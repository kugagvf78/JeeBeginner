import { CustomerThongTinService } from './../Services/customer-thong-tin.service';
import { CustomerAppStatusModel, CustomerModel } from './../Model/customer-management.model';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener, Inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { BehaviorSubject, Subscription } from 'rxjs';
import { LayoutUtilsService, MessageType } from '../../../_core/utils/layout-utils.service';
import { DanhMucChungService } from '../../../_core/services/danhmuc.service';
import { ResultObjModel } from '../../../_core/models/_base.model';
import { DatePipe } from '@angular/common';
import { tap } from 'rxjs/operators';
import { AccountStatusModel } from '../../AccountManagement/Model/account-management.model';
import { MatFormFieldModule } from '@angular/material/form-field';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-customer-status-dialog',
  templateUrl: './customer-status-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatFormFieldModule, AsyncPipe, FormsModule, ReactiveFormsModule, CommonModule]
})
export class CustomerStatusDialogComponent implements OnInit, OnDestroy {
  item: CustomerModel = new CustomerModel();
  isLoading = false;
  formGroup!: FormGroup;
  private subscriptions: Subscription[] = [];
  isLoadingSubmit$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<CustomerStatusDialogComponent>,
    private fb: FormBuilder,
    public customerThongTinService: CustomerThongTinService,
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
    this.item.RowID = this.data.item.RowID;
    this.loadForm();
    const sb = this.customerThongTinService.isLoading$.subscribe((res) => {
      this.isLoading = res;
    })
    this.subscriptions.push(sb);
  }

  loadForm() {
    this.formGroup = this.fb.group({
      ghichu: ['', Validators.compose([Validators.required, Validators.minLength(3), Validators.maxLength(500)])],
    });
  }

  setValueToForm(note: string) {
    this.formGroup.controls['ghichu'].setValue(note);
  }

  getTitle() {
    if (!this.data.item.Status) {
      return 'Mở App' + ' ' + this.data.item.AppName;
    }
    return 'Khóa App' + ' ' + this.data.item.AppName;
  }

  private prepareData(): CustomerAppStatusModel {
    let model = new CustomerAppStatusModel();
    model.empty();
    model.customerID = this.data.CustomerID;
    model.appID = this.data.item.AppID;
    model.status = this.data.item.Status;
    model.note = this.formGroup.controls['ghichu'].value;
    return model;
  }

  onSubmit() {
    if (this.formGroup.valid) {
      const model = this.prepareData();
      this.update(model);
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

  update(item: CustomerAppStatusModel) {
    this.isLoadingSubmit$.next(true);
    this.customerThongTinService.updateStatus(item).subscribe((res:any) => {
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
      const _title = 'Title';
      const _description = 'Description';
      const _waitDesciption = 'WaitDescription';
      const popup = this.layoutUtilsService.deleteElement(_title, _description, _waitDesciption);
      popup.afterClosed().subscribe((res) => {
        res ? this.dialogRef.close() : undefined
      })
    }
  }

  checkDataBeforeClose(): boolean {
    const model = this.prepareData();
    return model.note === "";
  }

  @HostListener('window:beforeunload', ['$event'])
beforeunloadHandler(e: any): string | undefined {
  if (!this.checkDataBeforeClose()) {
    e.preventDefault(); //for Firefox
    return (e.returnValue = ''); //for Chrome
  }
  return undefined;
}
}
