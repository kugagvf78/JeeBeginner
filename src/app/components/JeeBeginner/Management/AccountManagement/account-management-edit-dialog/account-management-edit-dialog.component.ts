import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostListener,
  Inject,
  OnDestroy,
  OnInit,
  Output,
  ViewEncapsulation
} from '@angular/core';
import {
  MatDialogRef,
  MAT_DIALOG_DATA
} from '@angular/material/dialog';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators
} from '@angular/forms';
import {
  BehaviorSubject,
  Observable,
  Subscription
} from 'rxjs';
import { map, finalize } from 'rxjs/operators';
import { DatePipe, AsyncPipe, CommonModule } from '@angular/common';
import { AccountManagementService } from '../Services/account-management.service';
import { AccountModel } from '../Model/account-management.model';
import { PartnerFilterDTO } from '../../PartnerManagement/Model/partner-management.model';
import { LayoutUtilsService, MessageType } from '../../../_core/utils/layout-utils.service';
import { GeneralService } from '../../../_core/services/general.service';
import { AuthService } from '../../../../../services/auth.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-account-management-edit-dialog',
  templateUrl: './account-management-edit-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [
    CommonModule, MatIcon,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    AsyncPipe
  ],
  providers: [AccountManagementService, GeneralService, DatePipe]
})
export class AccountManagementEditDialogComponent implements OnInit, OnDestroy {
  @Output() accountCreated = new EventEmitter<void>();
  private originalPassword = '';
  item: AccountModel = new AccountModel();
  isLoading = false;
  formGroup!: FormGroup;
  partnerFilters: PartnerFilterDTO[] = [];
  filterForm!: FormControl;
  isInitData = new BehaviorSubject<boolean>(false);
  isInitData$ = this.isInitData.asObservable();
  isLoadingSubmit$ = new BehaviorSubject<boolean>(false);
  isMasterAccount$!: Observable<boolean>;
  private subscriptions: Subscription[] = [];
  private isEditMode = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<AccountManagementEditDialogComponent>,
    private fb: FormBuilder,
    public accountManagementService: AccountManagementService,
    private changeDetect: ChangeDetectorRef,
    private layoutUtilsService: LayoutUtilsService,
    public general: GeneralService,
    public authService: AuthService,
    public datepipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.item = Object.assign(new AccountModel(), this.data?.item || {});
    this.isEditMode = !!(this.item.rowId && this.item.rowId !== 0);
    this.loadForm();

    const subLoading = this.accountManagementService.isLoading$.subscribe(res => {
      this.isLoading = res;
      this.changeDetect.markForCheck();
    });
    this.subscriptions.push(subLoading);

    this.isMasterAccount$ = this.authService.currentUser$.pipe(
      map(user => user?.isMasterAccount ?? false)
    );

    const currentUser = this.authService.currentUserValue;
    if (currentUser?.isMasterAccount) {
      const subFilter = this.accountManagementService.getPartnerFilters().subscribe(res => {
        this.partnerFilters = res?.data || [];
        this.filterForm = new FormControl(this.item?.partnerId || this.partnerFilters[0]?.rowId || null);
        this.isInitData.next(true);
      });
      this.subscriptions.push(subFilter);
    }

    if (this.isEditMode) {
      this.loadInitData();
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sb => sb.unsubscribe());
  }

  loadInitData() {
    const sbGet = this.accountManagementService.getById(this.item.rowId).subscribe((res: AccountModel) => {
      this.item = res;
      this.originalPassword = res.password || '';
      this.setValueToForm(res);

      if (this.filterForm) {
        this.filterForm.setValue(res.partnerId || null);
      }
    });
    this.subscriptions.push(sbGet);
  }

  loadForm() {
    this.formGroup = this.fb.group({
      hoten: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      sodienthoai: ['', [Validators.required, Validators.pattern(/^-?(0|[0-9]\d*)?$/), Validators.maxLength(10)]],
      gioitinh: ['Nam', [Validators.required]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(50)]],
      ghichu: ['', Validators.maxLength(500)],
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      password: ['', [this.isEditMode ? Validators.maxLength(100) : Validators.required, Validators.maxLength(100)]],
      repassword: ['', [this.isEditMode ? Validators.maxLength(100) : Validators.required, Validators.maxLength(100)]]
    });
  }

  setValueToForm(model: AccountModel) {
    const genderMap: any = { 'Nam': 'Nam', 'Nữ': 'Nữ', 'Nu': 'Nữ' };

    this.formGroup.patchValue({
      hoten: model.fullname,
      gioitinh: genderMap[model.gender],
      sodienthoai: model.mobile,
      email: model.email,
      ghichu: model.note,
      username: model.username,
      password: model.password,
      repassword: model.password
    });
  }

  getTitle(): string {
    return this.isEditMode
      ? `Sửa tài khoản ${this.item.username || ''}`
      : 'Tạo tài khoản sử dụng';
  }

  prepareData(): AccountModel {
    const model = new AccountModel();
    model.empty();
    model.rowId = this.item.rowId;
    model.email = this.formGroup.value.email;
    model.fullname = this.formGroup.value.hoten;
    model.gender = this.formGroup.value.gioitinh;
    model.mobile = this.formGroup.value.sodienthoai;
    model.note = this.formGroup.value.ghichu;
    model.username = this.formGroup.value.username;
    model.partnerId = this.item.partnerId;

    if (this.formGroup.value.password?.trim() && this.formGroup.value.password !== this.originalPassword) {
      model.password = this.formGroup.value.password;
    } else {
      model.password = '';
    }

    return model;
  }
  isControlInvalid(controlName: string, errorType?: string): boolean {
    const control = this.formGroup.get(controlName);
    if (!control) return false;
    return control.touched && control.invalid &&
      (!errorType || control.hasError(errorType));
  }

  private validatePasswords(): boolean {
    if (this.formGroup.value.password !== this.formGroup.value.repassword) {
      this.layoutUtilsService.showActionNotification(
        'Mật khẩu không trùng khớp',
        MessageType.Read,
        999999999,
        true,
        false,
        3000,
        'top',
        0
      );
      return false;
    }
    return true;
  }

  onSaveAndClose() {
    if (!this.formGroup.valid || !this.validatePasswords()) {
      this.validateAllFormFields(this.formGroup);
      return;
    }
    const model = this.prepareData();
    this.isEditMode ? this.update(model) : this.create(model, true);
  }

  onSaveAndContinue() {
    if (!this.formGroup.valid || !this.validatePasswords()) {
      this.validateAllFormFields(this.formGroup);
      return;
    }
    const model = this.prepareData();
    this.create(model, false);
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

  create(item: AccountModel, closeAfterSave = true) {
    this.isLoadingSubmit$.next(true);
    const currentUser = this.authService.currentUserValue;
    if (currentUser?.isMasterAccount) {
      item.partnerId = this.filterForm.value;
    }

    this.accountManagementService.createAccount(item).pipe(
      finalize(() => this.isLoadingSubmit$.next(false))
    ).subscribe({
      next: res => {
        if (closeAfterSave) {
          this.dialogRef.close({ status: 1, data: res });
        } else {
          this.layoutUtilsService.showActionNotification(
            'Tạo tài khoản thành công',
            MessageType.Create,
            3000
          );
          this.accountCreated.emit();
          this.resetFormAfterSave();
        }
      },
      error: err => {
        this.layoutUtilsService.showActionNotification(
          err?.error?.message || 'Lỗi tạo tài khoản',
          MessageType.Read,
          999999999,
          true,
          false,
          3000,
          'top',
          0
        );
      }
    });
  }

  update(item: AccountModel) {
    this.isLoadingSubmit$.next(true);

    this.accountManagementService.updateAccount(item).pipe(
      finalize(() => this.isLoadingSubmit$.next(false))
    ).subscribe({
      next: res => {
        this.layoutUtilsService.showActionNotification(
          'Cập nhật tài khoản thành công',
          MessageType.Update,
          3000
        );
        this.dialogRef.close({ status: 1, data: res });
      },
      error: err => {
        this.layoutUtilsService.showActionNotification(
          err?.error?.message || 'Lỗi cập nhật tài khoản',
          MessageType.Read,
          999999999,
          true,
          false,
          3000,
          'top',
          0
        );
      }
    });
  }

  private resetFormAfterSave() {
    this.formGroup.reset();
    this.formGroup.markAsPristine();
    this.formGroup.markAsUntouched();
    this.item = new AccountModel();
    this.item.rowId = 0;

    setTimeout(() => {
      const firstInput = document.querySelector<HTMLInputElement>('input[formControlName="hoten"]');
      if (firstInput) firstInput.focus();
    }, 200);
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

    if (!this.isEditMode) {
      const isFormEmpty = Object.values(this.formGroup.value)
        .every(value => !value || value === '' || value === 'Nam');
      return isFormEmpty;
    }

    const normalizedOld = {
      email: this.item.email || '',
      fullname: this.item.fullname || '',
      gender: this.item.gender === 'Nu' ? 'Nữ' : this.item.gender || '',
      mobile: this.item.mobile || '',
      note: this.item.note || '',
      username: this.item.username || '',
      password: this.item.password || ''
    };

    const normalizedNew = {
      email: model.email,
      fullname: model.fullname,
      gender: model.gender,
      mobile: model.mobile,
      note: model.note,
      username: model.username,
      password: model.password || normalizedOld.password
    };

    return this.general.isEqual(normalizedOld, normalizedNew);
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeunloadHandler(e: any): string | undefined {
    if (!this.checkDataBeforeClose()) {
      e.preventDefault();
      return (e.returnValue = '');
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
