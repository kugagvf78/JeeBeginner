import { ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener, Inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { BehaviorSubject, of, ReplaySubject, Subscription } from 'rxjs';
import { AuthService } from '../../../../../services/auth.service';
import { LayoutUtilsService, MessageType } from '../../../_core/utils/layout-utils.service';
import { GeneralService } from '../../../_core/services/general.service'; import { ResultModel, ResultObjModel } from '../../../_core/models/_base.model';
import { DatePipe } from '@angular/common';
import { finalize, tap } from 'rxjs/operators';
import { PaginatorComponent } from '../../../../../shared/crud-table/components/paginator/paginator.component';
import { PartnerManagementService } from '../Services/partner-management.service';
import { PartnerModel } from '../Model/partner-management.model';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-partner-management-edit-dialog',
  templateUrl: './partner-management-edit-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, ReactiveFormsModule, CommonModule, MatFormFieldModule,
    MatDialogModule,
    MatButtonModule,
    MatDatepickerModule, MatIcon,
    MatInputModule,
    MatNativeDateModule
  ]

})
export class PartnerManagementEditDialogComponent implements OnInit, OnDestroy {
  item: PartnerModel = new PartnerModel();
  isLoading = false;
  formGroup!: FormGroup;
  private subscriptions: Subscription[] = [];
  isLoadingSubmit$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<PartnerManagementEditDialogComponent>,
    private fb: FormBuilder,
    public partnerManagementService: PartnerManagementService,
    private changeDetect: ChangeDetectorRef,
    private layoutUtilsService: LayoutUtilsService,
    public generalService: GeneralService,
    private authService: AuthService,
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
    const sb = this.partnerManagementService.isLoading$.subscribe((res) => {
      this.isLoading = res;
    })
    this.subscriptions.push(sb);
    this.loadInitData();
  }

  loadInitData() {
    if (this.item.rowId !== 0) {
      const sbGet = this.partnerManagementService.getPartnerModelByRowID(this.item.rowId).pipe(tap((res: ResultObjModel<PartnerModel>) => {
        if (res.status === 1) {
          this.item = res.data;
          this.setValueToForm(res.data);
        }
      })).subscribe();
      this.subscriptions.push(sbGet);
    }
  }

  loadForm() {
    this.formGroup = this.fb.group({
      tendoitac: ['', Validators.compose([Validators.required, Validators.minLength(3), Validators.maxLength(200)])],
      nguoilienhe: ['', Validators.compose([Validators.required, Validators.minLength(3), Validators.maxLength(50)])],
      ngaybatdausudung: ['', Validators.compose([Validators.required])],
      sodienthoai: ['', Validators.compose([Validators.required, Validators.pattern(/^-?(0|[0-9]\d*)?$/), Validators.maxLength(50)])],
      code: ['', Validators.compose([Validators.required, Validators.maxLength(50)])],
      email: ['', Validators.compose([Validators.required, Validators.email, Validators.maxLength(50)])],
      ghichu: ['', Validators.compose([Validators.maxLength(500)])],
      username: ['', Validators.compose([Validators.required, Validators.minLength(3), Validators.maxLength(50)])],
      password: ['', Validators.compose([Validators.required, Validators.maxLength(100)])],
      repassword: ['', Validators.compose([Validators.required, Validators.maxLength(100)])]
    });

    // this.formGroup.controls.code.valueChanges.subscribe((res) => {
    //   res ? this.formGroup.controls.username.setValue(res + '.') : this.formGroup.controls.username.setValue(undefined);
    // }
    // );
  }

  setValueToForm(partnerModel: PartnerModel) {
    this.formGroup.controls['tendoitac'].setValue(partnerModel.partnerName);
    this.formGroup.controls['nguoilienhe'].setValue(partnerModel.contactName);
    this.formGroup.controls['ngaybatdausudung'].setValue(this.generalService.f_string_date(partnerModel.joinDate));
    this.formGroup.controls['sodienthoai'].setValue(partnerModel.contactPhone);
    this.formGroup.controls['code'].setValue(partnerModel.code);
    this.formGroup.controls['email'].setValue(partnerModel.contactEmail);
    this.formGroup.controls['ghichu'].setValue(partnerModel.note);
    this.formGroup.controls['username'].setValue(partnerModel.username);
    this.formGroup.controls['password'].setValue(partnerModel.password);
    this.formGroup.controls['repassword'].setValue(partnerModel.password);
  }

  getTitle() {
    if (this.item.rowId === 0) {
      return 'Thêm đối tác';
    }
    return 'Sửa đối tác' + ' ' + this.item.partnerName;
  }

  private prepareData(): PartnerModel {
    let model = new PartnerModel();
    model.empty();
    model.rowId = this.item.rowId;
    model.code = this.formGroup.controls['code'].value;
    model.partnerName = this.formGroup.controls['tendoitac'].value;
    model.contactName = this.formGroup.controls['nguoilienhe'].value;
    model.note = this.formGroup.controls['ghichu'].value;
    model.contactPhone = this.formGroup.controls['sodienthoai'].value;
    model.contactEmail = this.formGroup.controls['email'].value;
    model.joinDate = this.formGroup.controls['ngaybatdausudung'].value ? this.generalService.format_date(this.formGroup.controls['ngaybatdausudung'].value) : "";
    model.username = this.formGroup.controls['username'].value;
    model.password = this.formGroup.controls['password'].value;
    return model;
  }

  passwordMatchError(): boolean {
    return (
      Boolean(this.formGroup.get('password')?.touched) &&
      Boolean(this.formGroup.get('repassword')?.touched) &&
      this.formGroup.get('password')?.value !== this.formGroup.get('repassword')?.value
    );
  }

  // Lưu và đóng popup
  onSaveAndClose() {
    if (this.formGroup.valid) {
      if (this.formGroup.controls['password'].value !== this.formGroup.controls['repassword'].value) {
        this.layoutUtilsService.showActionNotification(
          'Mật khẩu không trùng khớp',
          MessageType.Read,
          999999999,
          true,
          false,
          3000,
          'top',
        );
        return;
      }
      const model = this.prepareData();
      this.isLoadingSubmit$.next(true);

      (this.item.rowId === 0
        ? this.partnerManagementService.createPartner(model)
        : this.partnerManagementService.updatePartner(model)
      ).pipe(finalize(() => this.isLoadingSubmit$.next(false)))
        .subscribe((res) => {
          if (res && res.status === 1) {
            this.dialogRef.close(res); // Đóng popup
          } else {
            this.layoutUtilsService.showActionNotification(
              res?.error?.message || 'Lưu thất bại',
              MessageType.Read,
              3000
            );
          }
        });
    } else {
      this.validateAllFormFields(this.formGroup);
    }
  }

  // Lưu và tiếp tục nhập mới
  onSaveAndContinue() {
    if (this.formGroup.valid) {
      if (this.formGroup.controls['password'].value !== this.formGroup.controls['repassword'].value) {
        this.layoutUtilsService.showActionNotification(
          'Mật khẩu không trùng khớp',
          MessageType.Read,
          999999999,
          true,
          false,
          3000,
          'top',
        );
        return;
      }
      const model = this.prepareData();
      this.isLoadingSubmit$.next(true);

      this.partnerManagementService.createPartner(model).pipe(
        finalize(() => this.isLoadingSubmit$.next(false))
      ).subscribe((res) => {
        if (res && res.status === 1) {
          this.layoutUtilsService.showActionNotification(
            'Thêm đối tác thành công',
            MessageType.Create,
            3000
          );

          // Reset form để nhập tiếp
          this.formGroup.reset();
          this.item = new PartnerModel();
          this.item.empty();

          // Focus vào ô "Tên đối tác"
          setTimeout(() => {
            const firstInput = document.querySelector<HTMLInputElement>('input[formControlName="tendoitac"]');
            if (firstInput) firstInput.focus();
          }, 200);
        } else {
          this.layoutUtilsService.showActionNotification(
            res?.error?.message || 'Thêm đối tác thất bại',
            MessageType.Read,
            3000
          );
        }
      });
    } else {
      this.validateAllFormFields(this.formGroup);
    }
  }


  validateAllFormFields(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((field) => {
      const control = formGroup.get(field);
      if (control instanceof FormControl) {
        control.markAsTouched({ onlySelf: true });
      } else if (control instanceof FormGroup) {
        this.validateAllFormFields(control);
      }
    });
  }

  create(item: PartnerModel) {
    this.isLoadingSubmit$.next(true);
    this.partnerManagementService.createPartner(item).subscribe((res) => {
      if (res && res.status === 1) {
        this.isLoadingSubmit$.next(false);
        this.dialogRef.close(res);
      } else {
        this.layoutUtilsService.showActionNotification(res.error.message, MessageType.Read, 999999999, true, false, 3000, 'top');
      }
    });
  }

  update(item: PartnerModel) {
    this.isLoadingSubmit$.next(true);
    this.partnerManagementService.updatePartner(item).subscribe((res) => {
      this.isLoadingSubmit$.next(false);
      if (res && res.status === 1) {
        this.dialogRef.close(res);
      } else {
        this.layoutUtilsService.showActionNotification(res.error.message, MessageType.Read, 999999999, true, false, 3000, 'top', 0);
      }
    });
  }

  goBack() {
    if (this.checkDataBeforeClose()) {
      this.dialogRef.close();
    } else {
      const _title = "Xác nhận";
      const _description = "Bạn có các thay đổi chưa lưu. Bạn có muốn thoát?";
      const _waitDesciption = "Đang thoát";
      const popup = this.layoutUtilsService.deleteElement(_title, _description, _waitDesciption);
      popup.afterClosed().subscribe((res) => {
        res ? this.dialogRef.close() : undefined
      })
    }
  }

  checkDataBeforeClose(): boolean {
    const model = this.prepareData();
    if (this.item.rowId === 0) {
      const empty = new PartnerModel();
      empty.empty();
      return this.generalService.isEqual(empty, model);
    };
    return this.generalService.isEqual(model, this.item);
  }

  eventHandler(event: KeyboardEvent) {
    const length = this.formGroup.controls['code'].value.length + 1;

    if (event.target instanceof HTMLInputElement &&
      event.target.value.length === length &&
      (event.code === 'Backspace' || event.code === 'Delete')) {
      return false;
    }
    return true;
  }


  @HostListener('window:beforeunload', ['$event'])
  beforeunloadHandler(e: any): string | undefined {
    if (!this.checkDataBeforeClose()) {
      e.preventDefault(); // Firefox
      e.returnValue = ''; // Chrome
      return '';
    }
    return undefined;
  }

  @HostListener('document:keydown.control.enter', ['$event'])
  handleCtrlEnter(event: any) {
    const keyboardEvent = event as KeyboardEvent;
    keyboardEvent.preventDefault();
    this.onSaveAndContinue();
  }
}
