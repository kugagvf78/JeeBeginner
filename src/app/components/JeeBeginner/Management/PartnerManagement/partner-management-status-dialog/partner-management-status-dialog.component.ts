import { ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener, Inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormControl, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { BehaviorSubject, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LayoutUtilsService, MessageType } from '../../../_core/utils/layout-utils.service';
import { DanhMucChungService } from '../../../_core/services/danhmuc.service';
import { ResultObjModel } from '../../../_core/models/_base.model';
import { DatePipe, CommonModule } from '@angular/common';
import { PartnerManagementService } from '../Services/partner-management.service';
import { PartnerModel } from '../Model/partner-management.model';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormBuilder } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-partner-management-status-dialog',
  templateUrl: './partner-management-status-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule, MatFormFieldModule, MatInputModule, MatButtonModule]
})
export class PartnerManagementStatusDialogComponent implements OnInit, OnDestroy {
  item: PartnerModel = new PartnerModel();
  isLoading = false;
  formGroup!: FormGroup;
  note: string = '';
  private subscriptions: Subscription[] = [];
  isLoadingSubmit$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<PartnerManagementStatusDialogComponent>,
    private fb: FormBuilder,
    public partnerManagementService: PartnerManagementService,
    private changeDetect: ChangeDetectorRef,
    private layoutUtilsService: LayoutUtilsService,
    public danhmuc: DanhMucChungService,
    public datepipe: DatePipe,
    public dialog: MatDialog,
  ) { }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sb => sb.unsubscribe());
  }

  ngOnInit(): void {
    this.item.empty();
    this.item.rowId = this.data.item.rowId;
    this.loadForm();

    const sb = this.partnerManagementService.isLoading$.subscribe(res => {
      this.isLoading = res;
    });
    this.subscriptions.push(sb);
  }


  loadForm() {
    this.formGroup = this.fb.group({
      ghichu: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(500)]],
    });
  }

  setValueToForm(note: string) {
    this.formGroup.get('ghichu')?.setValue(note);
  }

  getTitle() {
    return this.data.item.isLock
      ? `Mở khóa đối tác ${this.data.item.partnerName}`
      : `Khóa đối tác ${this.data.item.partnerName}`;
  }

  onSubmit() {
    if (this.formGroup.valid) {
      const note = this.formGroup.get('ghichu')?.value || '';

      this.isLoadingSubmit$.next(true);

      const lock$ = this.data.item.isLock
        ? this.partnerManagementService.unlockPartner(this.data.item.rowId, note)
        : this.partnerManagementService.lockPartner(this.data.item.rowId, note);

      const sub = lock$.subscribe({
        next: (res) => {
          this.isLoadingSubmit$.next(false);
          if (res && res.status === 1) {
            this.dialogRef.close(res);
          } else {
            this.layoutUtilsService.showActionNotification(
              res.message || 'Thao tác thất bại',
              MessageType.Read,
              3000,
              true,
              false
            );
          }
        },
        error: () => {
          this.isLoadingSubmit$.next(false);
          this.layoutUtilsService.showActionNotification(
            'Lỗi khi cập nhật trạng thái',
            MessageType.Read,
            3000,
            true,
            false
          );
        }
      });

      this.subscriptions.push(sub);
    } else {
      this.validateAllFormFields(this.formGroup);
    }
  }

  validateAllFormFields(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach(field => {
      const control = formGroup.get(field);
      if (control instanceof FormControl) {
        control.markAsTouched({ onlySelf: true });
      } else if (control instanceof FormGroup) {
        this.validateAllFormFields(control);
      }
    });
  }

  goBack() {
    if (this.checkDataBeforeClose()) {
      this.dialogRef.close();
    } else {
      const popup = this.layoutUtilsService.deleteElement(
        'Xác nhận',
        'Bạn có các thay đổi chưa lưu. Bạn có muốn thoát?',
        'Đang thoát'
      );
      popup.afterClosed().subscribe(res => {
        if (res) this.dialogRef.close();
      });
    }
  }

  checkDataBeforeClose(): boolean {
    return this.formGroup.get('ghichu')?.value === this.note;
  }

  // @HostListener('window:beforeunload', ['$event'])
  // beforeunloadHandler(e: Event) {
  //   if (!this.checkDataBeforeClose()) {
  //     e.preventDefault();
  //     return (e.returnValue = '');
  //   }
  // }
}
