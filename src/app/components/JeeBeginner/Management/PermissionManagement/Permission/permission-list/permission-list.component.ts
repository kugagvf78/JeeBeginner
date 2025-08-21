import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { PermissionService } from '../Service/permission.service';
import { PermissionDTO } from '../Model/permission.model';
import { SortDirection } from '../../../../../../_metronic/shared/crud-table/sort.model';
import { PaginatorState } from '../../../../../../_metronic/shared/crud-table/models/paginator.model';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { SortIconComponent } from '../../../../../../shared/crud-table/components/sort-icon/sort-icon.component';
import { PaginatorComponent } from '../../../../../../_metronic/shared/crud-table/components/paginator/paginator.component';
import { PermissionEditDialogComponent } from '../permission-edit-dialog/permission-edit-dialog.component';

@Component({
    selector: 'app-permission-list',
    templateUrl: './permission-list.component.html',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatInputModule,
        MatDialogModule,
        SortIconComponent,
        PaginatorComponent
    ]
})
export class PermissionListComponent implements OnInit, OnDestroy {
    displayedColumns: string[] = ['stt', 'id_permit', 'tenquyen', 'description', 'thaotac'];
    filterGroup: FormGroup;
    searchGroup: FormGroup;
    sorting: { column: string; direction: SortDirection } = { column: '', direction: '' };
    paginator = new PaginatorState();
    showFilter = true;
    isLoading = false;
    private subscriptions: Subscription[] = [];
    filteredData: PermissionDTO[] = [];
    fullData: PermissionDTO[] = [];
    dataSource: MatTableDataSource<PermissionDTO> = new MatTableDataSource();

    constructor(
        private fb: FormBuilder,
        public service: PermissionService,
        private layoutUtilsService: LayoutUtilsService,
        public dialog: MatDialog,
        private router: Router
    ) {
        this.filterGroup = this.fb.group({ status: ['-1'] });
        this.searchGroup = this.fb.group({ searchTerm: [''] });
    }

    ngOnInit(): void {
        this.paginator.page = 1;
        this.loadData();

        const sub1 = this.service.isLoading$.subscribe(val => this.isLoading = val);
        const sub2 = this.service.permissions$.subscribe((data: PermissionDTO[]) => {
            this.fullData = data.map(item => ({ ...item }));
            this.paginator.total = this.fullData.length;
            this.applyFilters();
        });

        this.subscriptions.push(sub1, sub2);
        this.searchGroup.valueChanges.subscribe(() => this.applyFilters());
        this.filterGroup.valueChanges.subscribe(() => this.applyFilters());
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach(s => s.unsubscribe());
    }

    loadData(): void {
        this.service.getAll();
    }

    create(): void {
        const dialogRef = this.dialog.open(PermissionEditDialogComponent, {
            width: '800px',
            panelClass: 'custom-mdc-dialog'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 'saved') {
                this.service.getAll();
            }
        });
    }

    update(item: PermissionDTO): void {
        const dialogRef = this.dialog.open(PermissionEditDialogComponent, {
            width: '800px',
            panelClass: 'custom-mdc-dialog',
            data: {
                item: item,
                isEditMode: true
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 'saved') {
                this.service.getAll();
            }
        });
    }

    delete(item: PermissionDTO): void {
        const popup = this.layoutUtilsService.deleteElement(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa quyền "${item.tenquyen}" không?`,
            'Đang xóa...',
            'Xóa'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                this.service.delete(item.id_permit).subscribe({
                    next: () => {
                        this.layoutUtilsService.showActionNotification(
                            'Xóa thành công',
                            MessageType.Delete,
                            3000,
                            true,
                            false
                        );
                        this.loadData();
                    },
                    error: (err: any) => {
                        this.layoutUtilsService.showError(
                            err?.error?.message || 'Có lỗi xảy ra khi xóa quyền.',
                        );
                    }
                });
            }
        });
    }


    sort(column: string): void {
        if (this.sorting.column === column) {
            this.sorting.direction = this.sorting.direction === 'asc' ? 'desc' : 'asc';
        } else {
            this.sorting.column = column;
            this.sorting.direction = 'asc';
        }
        this.applyFilters();
    }

    paginate(event: PaginatorState): void {
        this.paginator = event;
        this.applyPagination();
    }

    applyPagination(): void {
        const start = (this.paginator.page - 1) * this.paginator.pageSize;
        const end = start + this.paginator.pageSize;
        this.dataSource.data = this.filteredData.slice(start, end);
    }

    getHeight(): string {
        return window.innerHeight - 259 + 'px';
    }

    applyFilters(): void {
        const searchTerm = this.searchGroup.value.searchTerm?.toLowerCase() || '';
        let filtered = [...this.fullData];

        // Lọc theo searchTerm
        filtered = filtered.filter(item =>
            (item.id_permit?.toString().toLowerCase().includes(searchTerm) || false) ||
            (item.tenquyen?.toLowerCase()?.includes(searchTerm) || false) ||
            (item.description?.toLowerCase()?.includes(searchTerm) || false)
        );

        // Áp dụng sắp xếp nếu có
        if (this.sorting.column && this.sorting.direction) {
            filtered = filtered.sort((a, b) => {
                const valueA = a[this.sorting.column as keyof PermissionDTO] ?? '';
                const valueB = b[this.sorting.column as keyof PermissionDTO] ?? '';

                if (valueA === '' && valueB === '') return 0;
                if (valueA === '') return this.sorting.direction === 'asc' ? 1 : -1;
                if (valueB === '') return this.sorting.direction === 'asc' ? -1 : 1;

                return this.sorting.direction === 'asc'
                    ? String(valueA).localeCompare(String(valueB))
                    : String(valueB).localeCompare(String(valueA));
            });
        }

        this.filteredData = filtered;
        this.paginator.total = filtered.length;
        this.applyPagination();
    }
}