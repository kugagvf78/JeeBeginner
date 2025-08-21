import { CustomerManagementService } from './../Services/customer-management.service';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener, Inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { BehaviorSubject, of, ReplaySubject, Subscription, Observable } from 'rxjs';
import { AuthService } from '../../../../../services/auth.service';
import { LayoutUtilsService, MessageType } from '../../../_core/utils/layout-utils.service';
import { GeneralService } from '../../../_core/services/general.service';
import { ResultModel, ResultObjModel } from '../../../_core/models/_base.model';
import { DatePipe } from '@angular/common';
import { finalize, tap } from 'rxjs/operators';
import { PaginatorState } from '../../../../../_metronic/shared/crud-table';
import { PartnerFilterDTO } from '../../PartnerManagement/Model/partner-management.model';
import { AppCustomerDTO, CustomerAppGiaHanModel, CustomerModelDTO } from '../Model/customer-management.model';
import { SelectionModel } from '@angular/cdk/collections';
import { CustomerThongTinService } from '../Services/customer-thong-tin.service';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { AsyncPipe } from '@angular/common';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-customer-gia-han-edit-dialog',
  templateUrl: './customer-gia-han-edit-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatCheckboxModule, MatFormFieldModule, AsyncPipe, MatDatepickerModule,
    ReactiveFormsModule, CommonModule
  ]
})
export class CustomerGiaHanEditDialogComponent implements OnInit, OnDestroy {
  item: CustomerAppGiaHanModel = new CustomerAppGiaHanModel();
  isLoading = false;
  formGroup!: FormGroup;
  partnerFilters: PartnerFilterDTO[] = [];
  private subscriptions: Subscription[] = [];
  filterForm!: FormControl;
  selection = new SelectionModel<number>(true, []);
  minDate!: Date;
  customer!: CustomerModelDTO;
  LstAppCustomerDTO: AppCustomerDTO[] = [];
  isLoadingSubmit$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<CustomerGiaHanEditDialogComponent>,
    private fb: FormBuilder,
    public customerThongTinService: CustomerThongTinService,
    private changeDetect: ChangeDetectorRef,
    private layoutUtilsService: LayoutUtilsService,
    public generalService: GeneralService,
    public authService: AuthService,
    public datepipe: DatePipe,
    public dialog: MatDialog,

  ) { }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sb => sb.unsubscribe());
  }

  ngOnInit(): void {
    this.item.empty();
    this.item.customerID = this.data.item.RowID;
    this.minDate = new Date();
    this.loadForm();
    const sb = this.customerThongTinService.isLoading$.subscribe((res) => {
      this.isLoading = res;
    })
    this.subscriptions.push(sb);
    this.isLoading = false;
    const add = this.customerThongTinService.getInfoAppByCustomerID(this.item.customerID).subscribe((res) => {
      if (res && res.status === 1) {
        this.LstAppCustomerDTO = res.data;
        this.isLoading = true;
        this.LstAppCustomerDTO.forEach(element => {
          this.selection.select(element.appID);
        });
        this.changeDetect.detectChanges();
      }
    });
    this.subscriptions.push(add);
    const customerSB = this.customerThongTinService.getCustomer(this.item.customerID).subscribe((res: ResultObjModel<CustomerModelDTO>) => {
      if (res && res.status === 1) {
        this.customer = res.data;
        this.setValueToForm(this.customer);
      } else {
        this.layoutUtilsService.showActionNotification(res.error.message, MessageType.Read, 999999999, true, false, 3000, 'top', 0);
      }
    });
    this.subscriptions.push(customerSB);
  }

  setValueToForm(model: CustomerModelDTO) {
    this.formGroup.controls['ghichu'].setValue(model.Note);
    if (model.GiaHanDenNgay) this.formGroup.controls['enddate'].setValue(this.generalService.f_string_date(model.GiaHanDenNgay));
  }

  loadForm() {
    this.formGroup = this.fb.group({
      ghichu: ['', Validators.compose([Validators.maxLength(500)])],
      enddate: ['', Validators.compose([Validators.required])],
    });
  }

  getTitle() {
    return 'Title';
  }

  private prepareData(): CustomerAppGiaHanModel {
    let model = new CustomerAppGiaHanModel();
    model.empty();
    model.customerID = this.item.customerID;
    model.endDate = (this.formGroup.controls['enddate'].value) ? this.generalService.format_date(this.formGroup.controls['enddate'].value) : '';
    model.note = this.formGroup.controls['ghichu'].value;
    model.lstAppCustomerID = this.selection.selected;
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

  update(item: CustomerAppGiaHanModel) {
    this.isLoadingSubmit$.next(true);
    this.customerThongTinService.UpdateCustomerAppGiaHanModel(item).subscribe((res) => {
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
    if (model.endDate === this.customer.GiaHanDenNgay && model.note === this.customer.Note) return true;
    return false;
  }


  @HostListener('window:beforeunload', ['$event'])
beforeunloadHandler(e: any): any {
  if (!this.checkDataBeforeClose()) {
    e.preventDefault(); //for Firefox
    e.returnValue = ''; //for Chrome
    return ''; // đảm bảo luôn return
  }
  return undefined;
}


}
