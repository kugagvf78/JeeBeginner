import { CustomerImportEditDialogComponent } from './../customer-import-edit-dialog/customer-import-edit-dialog.component';
import { CustomerAddDeleteAppDialogComponent } from './../customer-add-delete-app-dialog/customer-add-delete-app-dialog.component';
import { CustomerThongTinService } from './../Services/customer-thong-tin.service';
import { CustomerGiaHanEditDialogComponent } from './../customer-gia-han-edit-dialog/customer-gia-han-edit-dialog.component';
import { SelectionModel } from '@angular/cdk/collections';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { forkJoin } from 'rxjs';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { BehaviorSubject, merge, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';
import { TokenStorage } from '../../../../../services/token-storage.service';
import { SubheaderService } from '../../../../../_metronic/partials/layout';
import { LayoutUtilsService, MessageType } from '../../../_core/utils/layout-utils.service';
import { DanhMucChungService } from '../../../_core/services/danhmuc.service';
import { CustomerManagementService } from '../Services/customer-management.service';
import { CustomerManagementEditDialogComponent } from '../customer-management-edit-dialog/customer-management-edit-dialog.component';
import { GroupingState, PaginatorState, SortState } from '../../../../../_metronic/shared/crud-table';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AuthService } from '../../../../../services/auth.service';
import { CustomerAddNumberStaffDialogComponent } from '../customer-add-number-staff-dialog/customer-add-number-staff-dialog.component';
import { CustomerResetPasswordDialog } from '../customer-reset-password/customer-reset-password.component';
import { DateFilterCustomer } from '../Model/DateFilter-customer.model';
import { showSearchFormModel } from '../../../_shared/jee-search-form/jee-search-form.model';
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
import { MatSortModule } from '@angular/material/sort'; // <-- nhiều người quên
import { MatPaginatorModule } from '@angular/material/paginator';
import { PaginatorComponent } from '../../../../../shared/crud-table/components/paginator/paginator.component';
import { SortIconComponent } from '../../../../../shared/crud-table/components/sort-icon/sort-icon.component';
import { JeeSearchFormComponent } from '../../../_shared/jee-search-form/jee-search-form.component';
import { SortDirection } from '@angular/material/sort';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-customer-management-list',
  templateUrl: './customer-management-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DanhMucChungService, DatePipe],
  imports: [
    ReactiveFormsModule, MatTableModule, MatButtonModule, MatSortModule, MatPaginatorModule,
    FormsModule, MatIconModule, MatInputModule, MatFormFieldModule,
    CommonModule, PaginatorComponent, SortIconComponent, MatMenuModule,
    ReactiveFormsModule, RouterModule, JeeSearchFormComponent,
  ],
})
export class CustomerManagementListComponent implements OnInit, OnDestroy {
  isLoading!: boolean;
  filterGroup!: FormGroup;
  searchGroup!: FormGroup;
  dateFilter!: DateFilterCustomer;
  loadingDateFilter$ = new BehaviorSubject<boolean>(false);
  paginator: PaginatorState = new PaginatorState();
  allCustomers: any[] = [];
  private subscriptions: Subscription[] = [];
  displayedColumns = [
    'thongtinkhachhang',
    'thongtinnguoihotro',
    'dienthoainguoidaidien',
    'thongtinsudung',
    'thaotac'
  ];
  showSearch = new showSearchFormModel();

  sorting: { column: string; direction: SortDirection } = {
    column: '',
    direction: '',
  };

  constructor(
    private changeDetect: ChangeDetectorRef,
    public customerManagementService: CustomerManagementService,
    public subheaderService: SubheaderService,
    private layoutUtilsService: LayoutUtilsService,
    private tokenStorage: TokenStorage,
    public dialog: MatDialog,
    public danhmuc: DanhMucChungService,
    private auth: AuthService,
    public customerThongTinService: CustomerThongTinService,
    private fb: FormBuilder
  ) { }

  ngOnInit(): void {
    this.getDateFilter();
    this.customerManagementService.fetch(undefined, undefined, this.paginator);
    const sb = this.customerManagementService.isLoading$.subscribe((res) => (this.isLoading = res));
    this.subscriptions.push(sb);
    this.configShowSearch();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sb) => sb.unsubscribe());
  }


  getDateFilter() {
    this.loadingDateFilter$.next(true);

    const hetHan$ = this.customerManagementService.getAllCustomerHetHan();
    const sapHetHan$ = this.customerManagementService.getAllCustomerSapHetHan(14);
    const allCustomers$ = this.customerManagementService.getListCustomerRaw();

    const sb = forkJoin([hetHan$, sapHetHan$, allCustomers$]).subscribe({
      next: ([hetHan, sapHetHan, allCustomers]) => {
        const hetHanIDs = hetHan?.data?.map((id: string) => id.toString()) ?? [];
        const sapHetHanIDs = sapHetHan?.data?.map((id: string) => id.toString()) ?? [];

        const isUsedIDs = allCustomers.filter(c => c.status === 1).map(c => c.rowID?.toString()).filter(Boolean);
        const isLockIDs = allCustomers.filter(c => c.status === 0).map(c => c.rowID?.toString()).filter(Boolean);
        const allIDs = allCustomers.map(c => c.rowID?.toString()).filter(Boolean);

        this.dateFilter = {
          HetHan: hetHanIDs.length,
          SapHetHan: sapHetHanIDs.length,
          IsUsed: isUsedIDs.length,
          IsLock: isLockIDs.length,
          All: allIDs.length,
          ListCustomerIDHetHan: hetHanIDs,
          ListCustomerIDSapHetHan: sapHetHanIDs,
          ListCustomerIDSDangSuDung: isUsedIDs,
        };

        this.allCustomers = allCustomers; // 🔧 Gán lại biến này để dùng khi lọc
        this.customerManagementService.setItems(allCustomers); // Hiện toàn bộ ban đầu

        this.changeDetect.detectChanges();
        this.loadingDateFilter$.next(false);
      },
      error: (err) => {
        console.error('❌ Lỗi khi load bộ lọc ngày:', err);
        this.loadingDateFilter$.next(false);
      },
    });

    this.subscriptions.push(sb);
  }




  getHeight(): string {
    return window.innerHeight - 259 + 'px';
  }

  getDate(date: string) {
    return date.split(' ')[0];
  }

  getDateTime(date: string) {
    const time = date.split(' ')[1];
    const day = date.split(' ')[0];
    return `${time} ${day}`;
  }

  create() {
    const dialogRef = this.dialog.open(CustomerManagementEditDialogComponent, {
      data: {},
      width: '1200px',
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((res) => {
      const msg = 'Thêm thành công';
      if (res) {
        this.layoutUtilsService.showActionNotification(msg, MessageType.Create, 4000, true, false);
      }
      this.customerManagementService.fetch();
    });
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeunloadHandler(e: any) {
    this.auth.updateLastlogin().subscribe();
  }

  giaHan(item: any) {
    const dialogRef = this.dialog.open(CustomerGiaHanEditDialogComponent, {
      data: { item },
      width: '900px',
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((res) => {
      const msg = 'Cập nhật thành công';
      if (res) {
        this.layoutUtilsService.showActionNotification(msg, MessageType.Create, 4000, true, false);
      }
      this.customerManagementService.fetch();
    });
  }

  addNumberStaff(item: any) {
    const dialogRef = this.dialog.open(CustomerAddNumberStaffDialogComponent, {
      data: { item },
      width: '900px',
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((res) => {
      const msg = 'Cập nhật thành công';
      if (res) {
        this.layoutUtilsService.showActionNotification(msg, MessageType.Create, 4000, true, false);
      }
      this.customerManagementService.fetch();
    });
  }

  resetPassword(item: any) {
    const dialogRef = this.dialog.open(CustomerResetPasswordDialog, {
      data: { item, CustomerID: item.RowID },
      width: '900px',
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((res) => {
      const msg = 'Cập nhật thành công';
      if (res) {
        this.layoutUtilsService.showActionNotification(msg, MessageType.Create, 4000, true, false);
      }
      this.customerManagementService.fetch();
    });
  }

  lockCustomer(item: any) {
    if (!this.customerManagementService.Visible) {
      this.layoutUtilsService.showError(
        'Bạn không có quyền này!',
      );
      return;
    }
    const message = 'Bạn có muốn khoá khách hàng này không? Quá trình khoá không thể hoàn tác.';
    const dialog = this.layoutUtilsService.deleteElement('', message);
    dialog.afterClosed().subscribe((confirm) => {
      if (confirm) {
        this.customerThongTinService.UpdateLock(item.RowID).subscribe(
          () => {
            this.layoutUtilsService.showActionNotification('Cập nhật thành công', MessageType.Create, 4000, true, false);

            this.customerManagementService.fetch();
          },
          (error) => {
            this.layoutUtilsService.showActionNotification(error.error.message, MessageType.Read, 9999, true, false);
          }
        );
      }
    });
  }

  filterDangSuDung() {
    const ids = this.allCustomers
      .filter(c => c.status === 1)
      .map(c => c.rowID?.toString())
      .filter(Boolean);
    const filtered = this.allCustomers.filter(c => ids.includes(c.rowID?.toString()));
    this.customerManagementService.setItems(filtered);
    this.paginator.page = 1; // Reset về trang đầu
    this.paginator.total = filtered.length;
  }

  filterDaKhoa() {
    const ids = this.allCustomers
      .filter(c => c.status === 0)
      .map(c => c.rowID?.toString())
      .filter(Boolean);
    const filtered = this.allCustomers.filter(c => ids.includes(c.rowID?.toString()));
    this.customerManagementService.setItems(filtered);
    this.paginator.page = 1; // Reset về trang đầu
    this.paginator.total = filtered.length;
  }

  filterSapHetHan() {
    const ids = this.dateFilter.ListCustomerIDSapHetHan ?? [];
    const filtered = this.allCustomers.filter(c => ids.includes(c.rowID?.toString()));
    this.customerManagementService.setItems(filtered);
    this.paginator.page = 1; // Reset về trang đầu
    this.paginator.total = filtered.length;
  }

  filterDaHetHan() {
    const ids = this.dateFilter.ListCustomerIDHetHan ?? [];
    const filtered = this.allCustomers.filter(c => ids.includes(c.rowID?.toString()));
    this.customerManagementService.setItems(filtered);
    this.paginator.page = 1; // Reset về trang đầu
    this.paginator.total = filtered.length;
  }

  filterAll() {
    this.customerManagementService.setItems(this.allCustomers);
    this.paginator.page = 1; // Reset về trang đầu
    this.paginator.total = this.allCustomers.length;
  }




  sort(column: string) {
    this.sorting.column = column;
    this.sorting.direction = this.sorting.direction === 'asc' ? 'desc' : 'asc';
    this.customerManagementService.fetch(undefined, this.sorting);
  }

  paginate(event: PaginatorState) {
    this.paginator = event;
    this.customerManagementService.fetch(undefined, this.sorting, this.paginator);
  }

  addDeleteApp(item: any) {
    const dialogRef = this.dialog.open(CustomerAddDeleteAppDialogComponent, {
      data: { item },
      width: '900px',
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((res) => {
      const msg = 'Cập nhật thành công';
      if (res) {
        this.layoutUtilsService.showActionNotification(msg, MessageType.Create, 4000, true, false);
      }
      this.customerManagementService.fetch();
    });
  }

  unLockCustomer(item: any) {
    const message = 'Bạn có muốn mở khoá khách hàng này không? Quá trình mở khoá không thể hoàn tác.';
    const dialog = this.layoutUtilsService.deleteElement('', message);
    dialog.afterClosed().subscribe((confirm) => {
      if (confirm) {
        this.customerThongTinService.UpdateUnLock(item.RowID).subscribe(
          () => {
            this.layoutUtilsService.showActionNotification('Cập nhật thành công', MessageType.Create, 4000, true, false);
            this.customerManagementService.fetch();
          },
          (error) => {
            this.layoutUtilsService.showActionNotification(error.error.message, MessageType.Read, 9999, true, false);
          }
        );
      }
    });
  }

  changeKeyword(val: string) {
    this.customerManagementService.fetch(val);
  }

  changeFilter(filter: string) {
    this.customerManagementService.fetch(filter);
  }

  configShowSearch() {
    this.showSearch.dakhoa = false;
    this.showSearch.isAdmin = false;
    this.showSearch.username = false;
    this.showSearch.titlekeyword = 'SEARCH';
    this.changeDetect.detectChanges();
  }

  import() {
    const dialogRef = this.dialog.open(CustomerImportEditDialogComponent, {
      data: {},
      width: '1200px',
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((res) => {
      const msg = 'Import thành công';
      if (res) {
        this.layoutUtilsService.showActionNotification(msg, MessageType.Create, 4000, true, false);
      }
      this.customerManagementService.fetch();
    });
  }
}