import { ResultObjModel } from './../../../_core/models/_base.model';
import { map } from 'rxjs/operators';
import { CustomerModel, CustomerModelDTO } from './../Model/customer-management.model';
import { CustomerThongTinService } from './../Services/customer-thong-tin.service';
import { ActivatedRoute } from '@angular/router';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { SubheaderService } from '../../../../../_metronic/partials/layout';
import { LayoutUtilsService, MessageType } from '../../../_core/utils/layout-utils.service';
import { DanhMucChungService } from '../../../_core/services/danhmuc.service';
import { CustomerManagementEditDialogComponent } from '../customer-management-edit-dialog/customer-management-edit-dialog.component';
import { GroupingState, PaginatorState, SortState } from '../../../../../_metronic/shared/crud-table';
import { FormGroup } from '@angular/forms';
import { AuthService } from '../../../../../services/auth.service';
import { DatePipe } from '@angular/common';
import { CustomerStatusDialogComponent } from '../customer-status-dialog/customer-status-dialog.component';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { SortIconComponent } from '../../../../../shared/crud-table/components/sort-icon/sort-icon.component';
import { PaginatorComponent } from '../../../../../shared/crud-table/components/paginator/paginator.component';

const COLOR_DANGHIEULUC = '#3699ff';
const COLOR_THANHLY = '#1bc5bd';
const COLOR_CHUAHIEULUC = '#ffa800';
const COLOR_HETHIEULUC = '#f64e60';

@Component({
  selector: 'app-customer-thong-tin-list',
  templateUrl: './customer-thong-tin-list.component.html',
  imports: [
    ReactiveFormsModule,MatTableModule, MatButtonModule, MatIconModule,
    FormsModule, MatInputModule, SortIconComponent, PaginatorComponent,
    CommonModule, 
    ReactiveFormsModule,RouterModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerThongTinListComponent implements OnInit, OnDestroy {
  paginator!: PaginatorState;
  sorting!: SortState;
  grouping!: GroupingState;
  isLoading!: boolean;
  filterGroup!: FormGroup;
  searchGroup!: FormGroup;
  private subscriptions: Subscription[] = [];
  displayedColumns = ['stt', 'tenungdung', 'ngayhethan', 'tinhtrang', 'ghichu'];
  idParam!: string;
  customerModel!: CustomerModelDTO;
  constructor(
    private changeDetect: ChangeDetectorRef,
    public customerThongTinService: CustomerThongTinService,
    public subheaderService: SubheaderService,
    private layoutUtilsService: LayoutUtilsService,
    public dialog: MatDialog,
    public danhmuc: DanhMucChungService,
    private auth: AuthService,
    private route: ActivatedRoute,
    public datepipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.idParam = this.route.snapshot.paramMap.get('id') || '' ;
    
    const getCustomersb = this.customerThongTinService
      .getCustomer(+this.idParam)
      .pipe(
        map((res: ResultObjModel<CustomerModelDTO>) => {
          if (res && res.status === 1) {
            this.customerModel = res.data;
          }
        })
      )
      .subscribe();
    this.subscriptions.push(getCustomersb);
    this.filter();
    this.grouping = this.customerThongTinService.grouping;
    this.paginator = this.customerThongTinService.paginator;
    this.sorting = this.customerThongTinService.sorting;
    const sb = this.customerThongTinService.isLoading$.subscribe((res) => (this.isLoading = res));
    this.subscriptions.push(sb);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sb) => sb.unsubscribe());
  }

  sort(column: string): void {
    const sorting = this.sorting;
    const isActiveColumn = sorting.column === column;
    if (!isActiveColumn) {
      sorting.column = column;
      sorting.direction = 'asc';
    } else {
      sorting.direction = sorting.direction === 'asc' ? 'desc' : 'asc';
    }
    this.customerThongTinService.fetchStateSort({ sorting });
  }

  filter() {
    const filter: Record<string, any> = {};
    filter['CustomerID'] = this.idParam;
    this.customerThongTinService.patchState({ filter });
  }

  paginate(paginator: PaginatorState) {
    this.customerThongTinService.fetchStateSort({ paginator });
  }

  getHeight(): any {
    let tmp_height = 0;
    tmp_height = window.innerHeight - 236;
    return tmp_height + 'px';
  }

  getDate(date: string) {
    return date.split(' ')[0];
  }
  getDateTime(date: string) {
    const time = date.split(' ')[1];
    const day = date.split(' ')[0];
    return time + ' ' + day;
  }

  create() {
    let saveMessageTranslateParam = '';
    saveMessageTranslateParam += 'Thêm thành công';
    const saveMessage = 'Thêm thành công';
    const messageType = MessageType.Create;
    const dialogRef = this.dialog.open(CustomerManagementEditDialogComponent, {
      data: {},
      width: '1200px',
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((res) => {
      if (!res) {
        this.customerThongTinService.fetch();
      } else {
        this.layoutUtilsService.showActionNotification(saveMessage, messageType, 4000, true, false);
        this.customerThongTinService.fetch();
      }
    });
  }

  format_date(value: any): any {
    let latest_date = this.datepipe.transform(value, 'dd/MM/yyyy');
    return latest_date;
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeunloadHandler(_e: any) {
    // this.auth.updateLastlogin().subscribe();
  }

  getTileStatus(value: boolean) {
    if (value) return 'Tạm khóa';
    return 'Đang sử dụng';
  }

  getColorStatus(value: boolean) {
    if (!value) return COLOR_DANGHIEULUC;
    return COLOR_HETHIEULUC;
  }
  updateStatus(item: any) {
    const CustomerID = +this.idParam;
    const saveMessage = 'Cập nhật thành công';
    const messageType = MessageType.Create;
    const dialogRef = this.dialog.open(CustomerStatusDialogComponent, {
      data: { item: item, CustomerID: CustomerID },
      width: '900px',
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((res) => {
      if (!res) {
        this.customerThongTinService.fetch();
      } else {
        this.layoutUtilsService.showActionNotification(saveMessage, messageType, 4000, true, false);
        this.customerThongTinService.fetch();
      }
    });
  }
  goBack(): void {
    window.history.back();
  }
}
