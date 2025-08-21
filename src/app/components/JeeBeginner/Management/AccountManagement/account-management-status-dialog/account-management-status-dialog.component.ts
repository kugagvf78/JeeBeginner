import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  HostListener,
  Inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import {
  MatDialog,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { BehaviorSubject, Subscription } from 'rxjs';
import { LayoutUtilsService, MessageType } from '../../../_core/utils/layout-utils.service';
import { DanhMucChungService } from '../../../_core/services/danhmuc.service';
import { ResultObjModel } from '../../../_core/models/_base.model';
import { DatePipe } from '@angular/common';
import { tap } from 'rxjs/operators';
import { AccountManagementService } from '../Services/account-management.service';
import { AccountModel, AccountStatusModel } from '../Model/account-management.model';
import { AsyncPipe } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';

@Component({
  selector: 'app-account-management-status-dialog',
  templateUrl: './account-management-status-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AccountManagementService],
  imports: [AsyncPipe, MatFormFieldModule, ReactiveFormsModule, CommonModule, MatInputModule, MatIcon, MatButton]
})
export class AccountManagementStatusDialogComponent implements OnInit, OnDestroy {
  item: AccountModel = new AccountModel();
  isLoading: any;
  formGroup!: FormGroup;
  note!: string;
  isLoadingSubmit$ = new BehaviorSubject<boolean>(false);
  private subscriptions: Subscription[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<AccountManagementStatusDialogComponent>,
    private fb: FormBuilder,
    public accountManagementService: AccountManagementService,
    private changeDetect: ChangeDetectorRef,
    private layoutUtilsService: LayoutUtilsService,
    public danhmuc: DanhMucChungService,
    public datepipe: DatePipe,
    public dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.item.empty();
    this.item.rowId = this.data.item.RowId;
    this.loadForm();
    this.subscriptions.push(
      this.accountManagementService.isLoading$.subscribe((res) => {
        this.isLoading = res;
        this.changeDetect.markForCheck();
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sb) => sb.unsubscribe());
  }

  loadForm() {
    this.formGroup = this.fb.group({
      ghichu: [
        '',
        Validators.compose([
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(50),
        ]),
      ],
    });
  }

  setValueToForm(note: string) {
    this.formGroup.controls['ghichu'].setValue(note || '');
  }

  getTitle(): string {
    return (this.data.item.IsLock ? 'Mở khóa tài khoản ' : 'Khóa tài khoản ')
      + this.data.item.Username;
  }

  private prepareData(): AccountStatusModel {
    const model = new AccountStatusModel();
    model.empty();
    model.rowID = this.data.item.RowId;
    model.isLock = this.data.item.IsLock;
    model.note = this.formGroup.controls['ghichu'].value;
    return model;
  }

  onSubmit(): void {
    if (this.formGroup.valid) {
      const model = this.prepareData();
      this.update(model);
    } else {
      this.validateAllFormFields(this.formGroup);
    }
  }

  validateAllFormFields(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((field) => {
      const control = formGroup.get(field);
      if (control instanceof FormControl) {
        control.markAsTouched({ onlySelf: true });
      } else if (control instanceof FormGroup) {
        this.validateAllFormFields(control);
      }
    });
  }

  update(item: AccountStatusModel) {
    this.isLoadingSubmit$.next(true);

    // ✅ Fix logic gọi API
    const request$ = item.isLock
      ? this.accountManagementService.unlockAccount(item.rowID, item.note)
      : this.accountManagementService.lockAccount(item.rowID, item.note);

    request$.subscribe((res: any) => {
      this.isLoadingSubmit$.next(false);
      if (res && res.message) {
        this.dialogRef.close(res);
      } else {
        this.layoutUtilsService.showError(
          res?.error?.message || 'Thao tác thất bại',
        );
      }
    });
  }

  goBack(): void {
    const formValues = this.formGroup.value;
    const hasInput = Object.values(formValues).some(value => !!value && value.toString().trim() !== '');
    const hasOriginalNote = !!this.note && this.note.trim() !== '';

    if (!hasOriginalNote && !hasInput) {
      this.dialogRef.close();
      return;
    }

    if (this.checkDataBeforeClose()) {
      this.dialogRef.close();
      return;
    }

    const popup = this.layoutUtilsService.deleteElement(
      'Cảnh báo',
      'Bạn có chắc chắn muốn thoát khi chưa lưu thay đổi?',
      'Đang xử lý...'
    );
    popup.afterClosed().subscribe((res) => {
      if (res) {
        this.dialogRef.close();
      }
    });
  }

  checkDataBeforeClose(): boolean {
    const currentNote = this.formGroup.controls['ghichu'].value;
    return currentNote.trim() === '';
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeunloadHandler(e: any): void {
    if (!this.checkDataBeforeClose()) {
      e.preventDefault();
      e.returnValue = '';
    }
  }
}
