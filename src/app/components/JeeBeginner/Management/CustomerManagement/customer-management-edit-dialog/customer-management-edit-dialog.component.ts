import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { BehaviorSubject, Subscription } from 'rxjs';
import { AuthService } from '../../../../../services/auth.service';
import { LayoutUtilsService, MessageType } from '../../../_core/utils/layout-utils.service';
import { DanhMucChungService } from '../../../_core/services/danhmuc.service';
import { ResultModel } from '../../../_core/models/_base.model';
import { CustomerManagementService } from '../Services/customer-management.service';
import { PaginatorState } from '../../../../../_metronic/shared/crud-table';
import { DatePipe } from '@angular/common';
import { finalize, tap } from 'rxjs/operators';
import { SelectionModel } from '@angular/cdk/collections';
import { AppListDTO, CustomerModel } from '../Model/customer-management.model';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { HostListener } from '@angular/core';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { AsyncPipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { MatOptionModule } from '@angular/material/core';

@Component({
    selector: 'app-customer-management-edit-dialog',
    templateUrl: './customer-management-edit-dialog.component.html',
    styleUrls: ['../customer-import-edit-dialog/customer-import-edit-dialog.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        ReactiveFormsModule, MatTableModule, MatButtonModule, MatSelectModule,
        FormsModule, MatIconModule, MatInputModule, MatFormFieldModule,
        CommonModule, MatMenuModule, MatCheckboxModule, MatDatepickerModule,
        ReactiveFormsModule, RouterModule, AsyncPipe, MatOptionModule
    ],
})
export class CustomerManagementEditDialogComponent implements OnInit, OnDestroy {
    item: any = [];
    isLoading = false;
    paginator!: PaginatorState;
    formGroup!: FormGroup;
    private subscriptions: Subscription[] = [];
    displayedColumns = ['select', 'tenapp', 'goisudung', 'soluongnhansu'];

    appCodes$ = new BehaviorSubject<AppListDTO[]>([]);
    itemIds: number[] = [];
    selection = new SelectionModel<number>(true, []);
    goisudungArrayFrom: FormControl[] = [];
    soluongnhansuArrayFrom: FormControl[] = [];
    inputSoLuongForm: FormControl = new FormControl('', Validators.pattern(/^-?(0|[0-9]\d*)?$/));
    isLoadingSubmit$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
    partnerFilters: any[] = [];
    filterForm = new FormControl();
    isInitData: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(true);

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialogRef: MatDialogRef<CustomerManagementEditDialogComponent>,
        private fb: FormBuilder,
        public customerManagementService: CustomerManagementService,
        private layoutUtilsService: LayoutUtilsService,
        public danhmuc: DanhMucChungService,
        public authService: AuthService,
        public datepipe: DatePipe,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnDestroy(): void {
        this.subscriptions.forEach((sb) => sb.unsubscribe());
    }

    ngOnInit(): void {
        const apps$ = this.customerManagementService.getListApp();
        const packages$ = this.customerManagementService.getPakageList();

        const request = forkJoin([apps$, packages$])
            .pipe(
                tap(([apps, packages]) => {
                    if (apps && apps.data && packages && packages.status === 1) {
                        apps.data.forEach((element: any) => {
                            element.LstPakage = packages.data
                                .filter((p: any) => p.appID === element.appID)
                                .map((p: any) => ({ rowID: p.rowID, title: p.title }));
                        });
                        this.appCodes$.next(apps.data);
                        this.addGoisudungArrayFrom();
                        this.addSoluongnhansuArrayFrom();
                        this.itemIds = apps.data.map((el: any) => el.appID);
                        this.cdr.markForCheck();
                    } else {
                        this.appCodes$.next([]);
                    }
                }),
                finalize(() => {
                    this.isLoading = true;
                })
            )
            .subscribe();

        this.subscriptions.push(request);

        const sb = this.customerManagementService.isLoading$.subscribe((res) => {
            this.isLoading = res;
        });
        this.subscriptions.push(sb);

        this.loadCustomer();
    }

    loadCustomer() {
        this.loadForm();
        this.selection.changed.subscribe(() => {
            this.validateAllSoLuongNhanSu(this.soluongnhansuArrayFrom);
        });
    }

    getTitle(): string {
        return this.item?.rowId ? 'Sửa khách hàng' : 'Quản lý khách hàng';
    }

    loadForm() {
        this.formGroup = this.fb.group({
            tencongty: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
            nguoidaidien: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
            ngaybatdausudung: ['', Validators.required],
            diachi: ['', Validators.required],
            gioitinh: ['Nam', Validators.required],
            sodienthoai: ['', [Validators.required, Validators.pattern(/^-?(0|[0-9]\d*)?$/)]],
            ngayhethan: [''],
            code: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            linhvuchoatdong: [''],
            ghichu: [''],
            username: ['', Validators.required],
            password: ['', Validators.required],
            repassword: ['', Validators.required],
        });

        this.formGroup.controls['code'].valueChanges.subscribe((res) => {
            res
                ? this.formGroup.controls['username'].setValue(res + '.')
                : this.formGroup.controls['username'].setValue(undefined);
        });
    }

    private prepareData(): CustomerModel {
        const customer = new CustomerModel();
        customer.empty();
        customer.Address = this.formGroup.controls['diachi'].value;
        customer.Code = this.formGroup.controls['code'].value;
        customer.CompanyName = this.formGroup.controls['tencongty'].value;
        customer.RegisterName = this.formGroup.controls['nguoidaidien'].value;
        customer.Gender = this.formGroup.controls['gioitinh'].value;
        customer.LinhVuc = this.formGroup.controls['linhvuchoatdong'].value;
        customer.Note = this.formGroup.controls['ghichu'].value;
        customer.Phone = this.formGroup.controls['sodienthoai'].value;
        customer.Email = this.formGroup.controls['email'].value;
        customer.RegisterDate = this.format_date(this.formGroup.controls['ngaybatdausudung'].value);
        customer.DeadlineDate = this.format_date(this.formGroup.controls['ngayhethan'].value);
        customer.AppID = this.selection.selected;
        customer.Username = this.formGroup.controls['username'].value;
        customer.Password = this.formGroup.controls['password'].value;

        const numberNhanSu: number[] = [];
        const goisudung: number[] = [];
        const lstDBCurrentID: number[] = [];

        this.appCodes$.value.forEach((item, index) => {
            if (customer.AppID.includes(item.appID)) {
                numberNhanSu.push(this.soluongnhansuArrayFrom[index].value);
                goisudung.push(this.goisudungArrayFrom[index].value);
                lstDBCurrentID.push(-1);
            }
        });

        customer.SoLuongNhanSu = numberNhanSu;
        customer.GoiSuDung = goisudung;
        customer.CurrentDBID = lstDBCurrentID;

        return customer;
    }

    onSaveAndClose() {
        if (this.formGroup.valid) {
            if (this.selection.selected.length === 0) {
                this.layoutUtilsService.showActionNotification('App chưa được chọn', MessageType.Read, 3000);
                return;
            }
            if (this.validateAllSoLuongNhanSu(this.soluongnhansuArrayFrom)) return;
            if (this.formGroup.controls['password'].value !== this.formGroup.controls['repassword'].value) {
                this.layoutUtilsService.showActionNotification('Mật khẩu không trùng khớp', MessageType.Read, 3000);
                return;
            }

            const customer = this.prepareData();
            this.isLoadingSubmit$.next(true);

            this.customerManagementService.createCustomer(customer)
                .pipe(finalize(() => this.isLoadingSubmit$.next(false)))
                .subscribe((res: any) => {
                    if (res && res.status === 1) {
                        this.dialogRef.close(res);
                    } else {
                        this.layoutUtilsService.showActionNotification(res?.error?.message || 'Thêm khách hàng thất bại', MessageType.Read, 3000);
                    }
                });
        } else {
            this.validateAllFormFields(this.formGroup);
        }
    }

    onSaveAndContinue() {
        if (this.formGroup.valid) {
            if (this.selection.selected.length === 0) {
                this.layoutUtilsService.showActionNotification('App chưa được chọn', MessageType.Read, 3000);
                return;
            }
            if (this.validateAllSoLuongNhanSu(this.soluongnhansuArrayFrom)) return;
            if (this.formGroup.controls['password'].value !== this.formGroup.controls['repassword'].value) {
                this.layoutUtilsService.showActionNotification('Mật khẩu không trùng khớp', MessageType.Read, 3000);
                return;
            }

            const customer = this.prepareData();
            this.isLoadingSubmit$.next(true);

            this.customerManagementService.createCustomer(customer)
                .pipe(finalize(() => this.isLoadingSubmit$.next(false)))
                .subscribe((res: any) => {
                    if (res && res.status === 1) {
                        this.layoutUtilsService.showActionNotification('Thêm khách hàng thành công', MessageType.Create, 3000);
                        this.formGroup.reset();
                        this.selection.clear();
                        this.soluongnhansuArrayFrom.forEach(fc => fc.reset());
                        this.goisudungArrayFrom.forEach((fc, index) => {
                            fc.setValue(this.appCodes$.value[index]?.LstPakage[0]?.rowID || null);
                        });
                    } else {
                        this.layoutUtilsService.showActionNotification(res?.error?.message || 'Thêm khách hàng thất bại', MessageType.Read, 3000);
                    }
                });
        } else {
            this.validateAllFormFields(this.formGroup);
        }
    }

    eventHandler(event: KeyboardEvent): boolean {
        // Ngăn không cho xóa phần username trước dấu '.'
        if (
            this.formGroup.controls['username'] &&
            event.target instanceof HTMLInputElement
        ) {
            const codeValue = this.formGroup.controls['code'].value;
            if (
                event.target.value.length <= codeValue.length + 1 &&
                (event.code === 'Backspace' || event.code === 'Delete')
            ) {
                return false;
            }
            if (event.target.value === '') {
                event.target.value = codeValue + '.';
            }
        }
        return true;
    }

    changeSoLuong() {
        this.soluongnhansuArrayFrom.forEach(fc => {
            fc.setValue(this.inputSoLuongForm.value);
        });
        this.validateAllSoLuongNhanSu(this.soluongnhansuArrayFrom);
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

    validateAllSoLuongNhanSu(formControl: FormControl[]): boolean {
        let isMark = false;
        this.appCodes$.value.forEach((item, index) => {
            if (this.selection.selected.includes(item.appID) && !formControl[index].value) {
                isMark = true;
                formControl[index].markAllAsTouched();
            } else {
                formControl[index].markAsUntouched();
            }
        });
        return isMark;
    }

    goBack() {
        this.dialogRef.close();
    }

    isAllSelected() {
        return this.selection.selected.length === this.itemIds.length;
    }

    masterToggle() {
        this.isAllSelected() ? this.selection.clear() : this.itemIds.forEach(row => this.selection.select(row));
    }

    private addGoisudungArrayFrom() {
        this.appCodes$.value.forEach((item) =>
            this.goisudungArrayFrom.push(new FormControl(item.LstPakage[0]?.rowID || null, Validators.required))
        );
    }

    private addSoluongnhansuArrayFrom() {
        this.appCodes$.value.forEach(() =>
            this.soluongnhansuArrayFrom.push(new FormControl('', [Validators.required, Validators.pattern(/^-?(0|[0-9]\d*)?$/)]))
        );
    }

    format_date(value: any): any {
        return this.datepipe.transform(value, 'dd/MM/yyyy');
    }

    disableApp(AppID: number) {
        if ([14, 16, 3].includes(AppID)) {
            this.selection.select(AppID);
            return true;
        }
        return false;
    }

    @HostListener('document:keydown.control.enter', ['$event'])
    handleCtrlEnter(event: any) {
        const keyboardEvent = event as KeyboardEvent;
        keyboardEvent.preventDefault();
        this.onSaveAndContinue();
    }
}