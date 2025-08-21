import { SelectionModel } from '@angular/cdk/collections';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, HostListener, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { LayoutUtilsService, MessageType } from '../../../_core/utils/layout-utils.service';
import { DanhMucChungService } from '../../../_core/services/danhmuc.service';
import { DeleteEntityDialogComponent } from '../../../_shared/delete-entity-dialog/delete-entity-dialog.component';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PartnerManagementEditDialogComponent } from '../partner-management-edit-dialog/partner-management-edit-dialog.component';
import { TokenStorage } from '../../../../../services/token-storage.service';
import { PartnerManagementService } from '../Services/partner-management.service';
import { GroupingState, PaginatorState, SortState } from '../../../../../_metronic/shared/crud-table';
import { SubheaderService } from '../../../../../_metronic/partials/layout';
import { PartnerModel } from '../Model/partner-management.model';
import { AuthService } from '../../../../../services/auth.service';
import { PartnerManagementStatusDialogComponent } from '../partner-management-status-dialog/partner-management-status-dialog.component';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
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
import { PaginatorComponent } from '../../../../../shared/crud-table/components/paginator/paginator.component';
import { MatIconModule } from '@angular/material/icon';
import { SortIconComponent } from '../../../../../shared/crud-table/components/sort-icon/sort-icon.component';
import { AsyncPipe } from '@angular/common';
import { ViewEncapsulation } from '@angular/core';
import { MatHeaderCellDef, MatHeaderRowDef, MatCellDef, MatTableModule } from '@angular/material/table';

const COLOR_DANGHIEULUC = '#3699ff';
const COLOR_HETHIEULUC = '#f64e60';

@Component({
  selector: 'app-partner-management-list',
  templateUrl: './partner-management-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DanhMucChungService, DatePipe],
  imports: [FormsModule, ReactiveFormsModule, CommonModule, MatFormFieldModule, MatDialogModule,
    MatButtonModule, AsyncPipe, MatCellDef, MatTableModule,
    MatDatepickerModule, MatHeaderCellDef,
    MatInputModule, SortIconComponent, MatHeaderRowDef,
    MatNativeDateModule, PaginatorComponent, MatIconModule]
})
export class PartnerManagementListComponent implements OnInit, OnDestroy {
  paginator!: PaginatorState;
  sorting!: SortState;
  grouping!: GroupingState;
  isLoading = false;
  filterGroup!: FormGroup;
  searchGroup!: FormGroup;
  private subscriptions: Subscription[] = [];
  displayedColumns = ['stt', 'code', 'tendoitac', 'nguoilienhe', 'dienthoai', 'ngaybatdau', 'soaccount', 'sokhachhang', 'tinhtrang', 'thaotac'];

  constructor(
    private changeDetect: ChangeDetectorRef,
    public partnerManagementService: PartnerManagementService,
    public subheaderService: SubheaderService,
    private layoutUtilsService: LayoutUtilsService,
    private tokenStorage: TokenStorage,
    public dialog: MatDialog,
    public danhmuc: DanhMucChungService,
    private auth: AuthService,
    private router: Router,
    private fb: FormBuilder,
    public datepipe: DatePipe,
  ) { }

  ngOnInit(): void {
    this.filterForm();
    this.searchForm();
    this.partnerManagementService.fetch();
    this.grouping = this.partnerManagementService.grouping;
    this.paginator = this.partnerManagementService.paginator;
    this.sorting = this.partnerManagementService.sorting;

    const sb = this.partnerManagementService.isLoading$.subscribe(res => (this.isLoading = res));
    this.subscriptions.push(sb);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sb => sb.unsubscribe());
  }

  // filtration
  filterForm() {
    this.filterGroup = this.fb.group({
      status: ['-1'],
      ngaybatdausudung: [null],
      ngayhethan: [null]
    });

    this.subscriptions.push(
      this.filterGroup.valueChanges.subscribe(() => this.filter())
    );
  }

  filter() {
    const filter: Record<string, any> = {};
    const status = this.filterGroup.get('status')?.value;
    const ngaybd = this.filterGroup.get('ngaybatdausudung')?.value;
    const ngaykt = this.filterGroup.get('ngayhethan')?.value;
    const searchTerm = this.searchGroup.get('searchTerm')?.value;

    if (status !== undefined && status !== null && status !== '-1') {
      filter['status'] = status;
    }
    if (ngaybd) {
      filter['ngaybatdausudung'] = ngaybd;
    }
    if (ngaykt) {
      filter['ngayhethan'] = ngaykt;
    }

    this.partnerManagementService.patchState({
      filter,
      searchTerm
    });
  }

  // search
  searchForm() {
    this.searchGroup = this.fb.group({
      searchTerm: [''],
    });

    const searchEvent = this.searchGroup.controls['searchTerm'].valueChanges
      .pipe(debounceTime(150), distinctUntilChanged())
      .subscribe(() => this.filter());

    this.subscriptions.push(searchEvent);
  }

  search(searchTerm: string) {
    this.partnerManagementService.patchState({ searchTerm });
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
    this.partnerManagementService.fetchStateSort({ sorting });
  }

  paginate(paginator: PaginatorState) {
    this.partnerManagementService.fetchStateSort({ paginator });
  }

  getHeight(): string {
    return window.innerHeight - 259 + 'px';
  }

  getDate(date: string) {
    return date.split(' ')[0];
  }

  getDateTime(date: string) {
    const [day, time] = [date.split(' ')[0], date.split(' ')[1]];
    return `${time} ${day}`;
  }

  create() {
    const item = new PartnerModel();
    item.empty();
    const dialogRef = this.dialog.open(PartnerManagementEditDialogComponent, {
      data: { item },
      width: '900px',
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe(res => {
      this.partnerManagementService.fetch();
      if (res) {
        this.layoutUtilsService.showActionNotification('Thêm thành công', MessageType.Create, 4000, true, false);
      }
    });
  }

  update(item: any) {
    console.log('item when open dialog:', item);
    const dialogRef = this.dialog.open(PartnerManagementEditDialogComponent, {
      data: { item },
      width: '1200px',
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe(res => {
      this.partnerManagementService.fetch();
      if (res) {
        this.layoutUtilsService.showActionNotification('Cập nhật thành công', MessageType.Update, 4000, true, false);
      }
    });
  }

  delete(item: PartnerModel) {
    const _title = 'Xác nhận xóa';
    const _description = `Bạn có chắc chắn muốn xóa đối tác "${item.partnerName}" không?`;
    const _waitDesciption = 'Đang xóa...';

    const popup = this.layoutUtilsService.deleteElement(
      _title,
      _description,
      _waitDesciption,
      'Xóa'
    );

    popup.afterClosed().subscribe((res) => {
      if (res) {
        this.partnerManagementService.deletePartner(item.rowId).subscribe({
          next: () => {
            this.layoutUtilsService.showActionNotification(
              'Xóa thành công',
              MessageType.Delete,
              3000,
              true,
              false
            );
            this.partnerManagementService.fetch(); // Load lại danh sách
          },
          error: (err) => {
            this.layoutUtilsService.showActionNotification(
              err?.error?.message || 'Xóa thất bại',
              MessageType.Read,
              3000,
              true,
              false
            );
          },
        });
      }
    });
  }

  // @HostListener('window:beforeunload', ['$event'])
  // beforeunloadHandler(e: Event) {
  //   this.auth.updateLastlogin().subscribe();
  // }

  getTileStatus(value: boolean) {
    return value ? 'Tạm khóa' : 'Đang sử dụng';
  }

  getColorStatus(value: boolean) {
    return value ? COLOR_HETHIEULUC : COLOR_DANGHIEULUC;
  }

  updateStatus(item: any) {
    if (!this.partnerManagementService.Visible) {
      this.layoutUtilsService.showError(
        'Bạn không có quyền này!',
      );
      return;
    }
    const dialogRef = this.dialog.open(PartnerManagementStatusDialogComponent, {
      data: { item: { ...item, rowId: item.rowId } },
      width: '900px',
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe(res => {
      this.partnerManagementService.fetch();
      if (res) {
        this.layoutUtilsService.showActionNotification('Cập nhật thành công', MessageType.Update, 4000, true, false);
      }
    });
  }

  goToAccount() {
    this.router.navigate(['/Management/AccountManagement']);
  }

  format_date(value: any): string | null {
    return this.datepipe.transform(value, 'dd/MM/yyyy');
  }
}
