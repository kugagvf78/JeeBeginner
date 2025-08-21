import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { AccountManagementService } from '../Services/account-management.service';
import { AuthService } from '../../../../../services/auth.service';
import { AccountDTO, AccountModel, AccountStatusModel } from '../../../../../components/JeeBeginner/Management/AccountManagement/Model/account-management.model';
import { Subscription } from 'rxjs';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { SortIconComponent } from '../../../../../_metronic/shared/crud-table/components/sort-icon/sort-icon.component';
import { SortDirection } from '../../../../../_metronic/shared/crud-table/sort.model';
import { PaginatorState } from '../../../../../_metronic/shared/crud-table/models/paginator.model';
import { PaginatorComponent } from '../../../../../_metronic/shared/crud-table/components/paginator/paginator.component';
import { AccountManagementEditDialogComponent } from '../account-management-edit-dialog/account-management-edit-dialog.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { ViewChild } from '@angular/core';
import { LayoutUtilsService, MessageType } from '../../../_core/utils/layout-utils.service';
import { EventEmitter, Output } from '@angular/core';
import { AccountManagementStatusDialogComponent } from '../account-management-status-dialog/account-management-status-dialog.component';
import { MatMenuModule } from '@angular/material/menu';
import { AccountPermitComponent } from '../../PermissionManagement/AccountPermit/account-permit.component';

@Component({
    selector: 'app-account-management-list',
    templateUrl: './account-management-list.component.html',
    standalone: true,
    imports: [
        MatTableModule, MatMenuModule,
        MatButtonModule,
        MatIconModule,
        MatInputModule,
        ReactiveFormsModule,
        FormsModule,
        PaginatorComponent,
        CommonModule,
        SortIconComponent,
        MatDialogModule
    ],

})
export class AccountManagementListComponent implements OnInit, OnDestroy {
    @Output() accountCreated = new EventEmitter<void>();
    displayedColumns: string[] = [
        'stt', 'username', 'tendoitac', 'hoten', 'dienthoai', 'ngaytao', 'dangnhaplancuoi', 'tinhtrang', 'thaotac'
    ];

    partnerFilters: any[] = [];
    filterGroup: FormGroup; searchGroup: FormGroup;

    sorting: { column: string; direction: SortDirection } = { column: '', direction: '' };
    paginator = new PaginatorState();

    isLoading = false;
    private subscriptions: Subscription[] = [];
    dataSource: MatTableDataSource<AccountDTO> = new MatTableDataSource();

    constructor(
        private fb: FormBuilder,
        private router: Router,
        public accountManagementService: AccountManagementService,
        public auth: AuthService,
        public dialog: MatDialog,
        private layoutUtilsService: LayoutUtilsService
    ) {
        this.filterGroup = this.fb.group({
            doitac: ['-1'],
            status: ['-1'],
        });

        this.searchGroup = this.fb.group({
            searchTerm: [''],
        });
    }

    ngOnInit(): void {
        this.loadAccounts();
        this.loadPartnerFilters();
        const sub1 = this.accountManagementService.isLoading$.subscribe(val => {
            this.isLoading = val;
        });

        const sub2 = this.accountManagementService.items$.subscribe(data => {
            this.dataSource.data = data.slice(0, this.paginator.pageSize);
            this.paginator.total = data.length;
        });

        this.subscriptions.push(sub1, sub2);
        this.searchGroup.valueChanges.subscribe(() => this.applyFilters());
        this.filterGroup.valueChanges.subscribe(() => this.applyFilters());
    }


    ngOnDestroy(): void {
        this.subscriptions.forEach(sub => sub.unsubscribe());
    }

    loadAccounts() {
        this.accountManagementService.getAll();
    }

    create() {
        const dialogRef = this.dialog.open(AccountManagementEditDialogComponent, {
            width: '900px',
            maxHeight: '90vh',
            disableClose: true,
            autoFocus: false,
            data: { item: { rowId: 0 } }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 1) {
                this.loadAccounts();
            }
        });

        // 👉 Lắng nghe sự kiện tạo tài khoản mà không đóng dialog
        dialogRef.componentInstance.accountCreated.subscribe(() => {
            this.loadAccounts();
        });
    }

    update(item: AccountModel) {

        const dialogRef = this.dialog.open(AccountManagementEditDialogComponent, {
            data: { item },
            width: '900px',
            disableClose: true,
        });

        dialogRef.afterClosed().subscribe(res => {
            if (res?.status === 1) {
                this.loadAccounts();
            }
        });
    }

    delete(item: any) {
        const _title = 'Xác nhận xóa';
        const _description = `Bạn có chắc chắn muốn xóa tài khoản "${item.username}" không?`;
        const _waitDesciption = 'Đang xóa...';
        const popup = this.layoutUtilsService.deleteElement(_title, _description, _waitDesciption, 'Xóa');

        popup.afterClosed().subscribe((res) => {
            if (res) {
                this.accountManagementService.delete(item.rowId).subscribe(() => {
                    this.layoutUtilsService.showActionNotification(
                        'Xóa thành công',
                        MessageType.Delete,
                        3000,
                        true,
                        false
                    );
                    this.loadAccounts(); // ✅ Load lại danh sách
                });
            }
        });
    }


    updateStatus(row: AccountDTO) {
        if (!this.accountManagementService.Visible) {
            this.layoutUtilsService.showError(
                'Bạn không có quyền này!',
            );
            return;
        }
        const dialogRef = this.dialog.open(AccountManagementStatusDialogComponent, {
            width: '600px',
            disableClose: true,
            data: {
                item: {
                    RowId: row.rowId,
                    IsLock: row.isLock,
                    Username: row.username
                }
            }
        });

        dialogRef.afterClosed().subscribe((res) => {
            if (res && res.message) {
                this.layoutUtilsService.showActionNotification(
                    res.message,
                    MessageType.Update,
                    3000,
                    true,
                    false
                );
                this.loadAccounts(); // ✅ Reload danh sách
            }
        });
    }

    goPermit(r: any) {
        this.router.navigate(
            ['/permission/account-permit', r.userGuid]
        );
    }


    getTileStatus(isLock: boolean): string {
        return isLock ? 'Tạm khóa' : 'Đang sử dụng';
    }

    getColorStatus(isLock: boolean): string {
        return isLock ? '#f64e60' : '#3699ff';
    }

    sort(column: string) {
        if (this.sorting.column === column) {
            this.sorting.direction = this.sorting.direction === 'asc' ? 'desc' : 'asc';
        } else {
            this.sorting.column = column;
            this.sorting.direction = 'asc';
        }

        this.dataSource.data = [...this.dataSource.data].sort((a, b) => {
            const valueA = this.getSortableValue(a, column);
            const valueB = this.getSortableValue(b, column);

            if (valueA == null || valueB == null) return 0;

            return this.sorting.direction === 'asc'
                ? String(valueA).localeCompare(String(valueB))
                : String(valueB).localeCompare(String(valueA));
        });
    }

    private getSortableValue(item: AccountDTO, column: string): string | number | boolean {
        switch (column) {
            case 'username':
                return item.username;
            case 'tendoitac':
                return item.partnerName || '';
            case 'tinhtrang':
                return item.isLock ? 'Khóa' : 'Đang sử dụng';
            case 'hoten':
                return item.fullname || '';
            default:
                return (item as any)[column];
        }
    }

    paginate(event: PaginatorState) {
        this.paginator = event;

        const start = (this.paginator.page - 1) * this.paginator.pageSize;
        const end = start + this.paginator.pageSize;

        const allData = this.accountManagementService['_items$'].getValue(); // ✅ Lấy dữ liệu hiện tại
        this.dataSource.data = allData.slice(start, end);
    }

    getHeight(): string {
        return window.innerHeight - 259 + 'px';
    }

    loadPartnerFilters() {
        this.accountManagementService.getPartnerFilters().subscribe({
            next: (res) => {
                this.partnerFilters = res?.data || [];
            },
            error: (err) => {
                console.error('Lỗi tải danh sách đối tác:', err);
            }
        });
    }

    applyFilters() {
        const searchTerm = this.searchGroup.value.searchTerm?.toLowerCase() || '';
        const status = this.filterGroup.value.status;
        const partnerName = this.filterGroup.value.doitac;

        this.dataSource.filterPredicate = (data: AccountDTO, filter: string) => {
            const matchesSearch =
                data.fullname?.toLowerCase().includes(searchTerm) ||
                data.username?.toLowerCase().includes(searchTerm);

            const matchesStatus =
                status === '-1' ||
                (status === '0' && !data.isLock) ||
                (status === '1' && data.isLock);

            const matchesPartner =
                partnerName === '-1' || data.partnerName === partnerName;

            return matchesSearch && matchesStatus && matchesPartner;
        };

        this.dataSource.filter = Math.random().toString();
    }


}
