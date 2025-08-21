import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { PaginatorComponent } from '../../../../../../_metronic/shared/crud-table/components/paginator/paginator.component';
import { PaginatorState } from '../../../../../../_metronic/shared/crud-table/models/paginator.model';
import { SortIconComponent } from '../../../../../../shared/crud-table/components/sort-icon/sort-icon.component';
import { SortDirection } from '../../../../../../_metronic/shared/crud-table/sort.model';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { BrandService } from '../Service/brand.service';
import { NhanHieuDTO } from '../Model/brand.model';
import { BrandEditDialogComponent } from '../brand-edit-dialog/brand-edit-dialog.component';
import { Subscription } from 'rxjs';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
    selector: 'app-brand-list',
    templateUrl: './brand-list.component.html',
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
        MatCheckboxModule,
        SortIconComponent,
        PaginatorComponent,
    ],
})
export class BrandListComponent implements OnInit, OnDestroy {
    displayedColumns: string[] = ['select', 'stt', 'tenNhanHieu', 'thaotac'];
    filterGroup: FormGroup;
    searchGroup: FormGroup;
    sorting: { column: string; direction: SortDirection } = { column: '', direction: '' };
    paginator = new PaginatorState();
    showFilter = true;
    filteredData: NhanHieuDTO[] = [];
    isLoading = false;
    private subscriptions: Subscription[] = [];
    dataSource: MatTableDataSource<NhanHieuDTO> = new MatTableDataSource();
    isAllSelected = false;
    isIndeterminate = false;

    constructor(
        private fb: FormBuilder,
        public service: BrandService,
        private layoutUtilsService: LayoutUtilsService,
        private router: Router,
        public dialog: MatDialog
    ) {
        this.filterGroup = this.fb.group({ status: ['-1'] });
        this.searchGroup = this.fb.group({ searchTerm: [''] });
    }

    ngOnInit(): void {
        this.paginator.page = 1;
        this.service.getAll();

        const sub1 = this.service.isLoading$.subscribe(val => (this.isLoading = val));
        const sub2 = this.service.items$.subscribe((data: any) => {
            const arr = Array.isArray(data) ? data : [];
            this.filteredData = arr;
            this.dataSource.data = arr.slice(0, this.paginator.pageSize);
            this.paginator.total = arr.length;
        });

        this.subscriptions.push(sub1, sub2);
        this.searchGroup.valueChanges.subscribe(() => this.applyFilters());
        this.filterGroup.valueChanges.subscribe(() => this.applyFilters());
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach(s => s.unsubscribe());
    }

    create(): void {
        const dialogRef = this.dialog.open(BrandEditDialogComponent, {
            width: '800px',
            data: { item: null },
        });

        // Gán sự kiện reloadList nếu dialog component có instance
        dialogRef.componentInstance.reloadList.subscribe(() => {
            this.service.getAll();
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 1) this.service.getAll();
        });
    }

    update(item: NhanHieuDTO): void {
        const dialogRef = this.dialog.open(BrandEditDialogComponent, {
            width: '800px',
            data: { item },
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 1) this.service.getAll();
        });
    }

    delete(item: NhanHieuDTO): void {
        const popup = this.layoutUtilsService.deleteElement(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa nhãn hiệu "${item.tenNhanHieu}" không?`,
            'Đang xóa...',
            'Xóa'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                this.service.delete(item.idNhanHieu).subscribe({
                    next: () => {
                        this.layoutUtilsService.showActionNotification('Xóa thành công', MessageType.Delete, 3000);
                        this.service.getAll();
                    },
                    error: (err: any) => {
                        this.layoutUtilsService.showError(
                            err?.error?.message || 'Có lỗi xảy ra'
                        );
                    }
                });
            }
        });
    }

    viewDetail(item: NhanHieuDTO): void {
        this.router.navigate(['/category/brand/detail', item.idNhanHieu]);
    }

    get selectedCount(): number {
        return this.dataSource.data.filter(d => d.selected).length;
    }

    get isDeleteDisabled(): boolean {
        return !this.dataSource.data.some(d => d.selected);
    }

    deleteSelected(): void {
        const selectedItems = this.dataSource.data.filter(d => d.selected);
        if (selectedItems.length === 0) return;

        const popup = this.layoutUtilsService.deleteElement(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa ${selectedItems.length} nhãn hiệu đã chọn?`,
            'Đang xóa...',
            'Xóa'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                selectedItems.forEach(item => {
                    this.service.delete(item.idNhanHieu).subscribe({
                        next: () => {
                            this.layoutUtilsService.showActionNotification('Xóa thành công', MessageType.Delete, 3000);
                            this.service.getAll();
                        },
                        error: (err: any) => {
                            this.layoutUtilsService.showError(
                                err?.error?.message || 'Có lỗi xảy ra'
                            );
                        }
                    });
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

        const dataToSort = this.filteredData.length ? this.filteredData : this.service['_items$'].getValue();

        const sorted = [...dataToSort].sort((a, b) => {
            const valueA = (a as any)[column];
            const valueB = (b as any)[column];
            if (valueA == null || valueB == null) return 0;
            return this.sorting.direction === 'asc'
                ? String(valueA).localeCompare(String(valueB))
                : String(valueB).localeCompare(String(valueA));
        });

        this.filteredData = sorted;
        const start = (this.paginator.page - 1) * this.paginator.pageSize;
        const end = start + this.paginator.pageSize;
        this.dataSource.data = sorted.slice(start, end);
    }

    paginate(event: PaginatorState): void {
        this.paginator = event;
        const start = (this.paginator.page - 1) * this.paginator.pageSize;
        const end = start + this.paginator.pageSize;
        const allData = this.service['_items$'].getValue() || [];
        this.dataSource.data = allData.slice(start, end).map(item => ({
            ...item,
            selected: item.selected || false,
        }));
    }

    getHeight(): string {
    return window.innerHeight - 259 + 'px';
  }

    applyFilters(): void {
        const searchTerm = this.searchGroup.value.searchTerm?.toLowerCase() || '';
        const status = this.filterGroup.value.status;
        const allData = this.service['_items$'].getValue() || [];

        const filtered = allData.filter(item => {
            const matchesSearch = item.tenNhanHieu?.toLowerCase().includes(searchTerm);
            const matchesStatus =
                status === '-1' ||
                (status === '0' && !item.isDel) ||
                (status === '1' && item.isDel);
            return matchesSearch && matchesStatus;
        });

        this.filteredData = filtered;
        this.paginator.total = filtered.length;
        const start = (this.paginator.page - 1) * this.paginator.pageSize;
        const end = start + this.paginator.pageSize;
        this.dataSource.data = filtered.slice(start, end);
    }

    updateHeaderCheckboxState(): void {
        const totalRows = this.dataSource.data.length;
        const selectedRows = this.dataSource.data.filter(row => row.selected).length;

        this.isAllSelected = selectedRows === totalRows && totalRows > 0;
        this.isIndeterminate = selectedRows > 0 && selectedRows < totalRows;
    }

    toggleSelectAll(event: any): void {
        const checked = event.checked;
        this.dataSource.data = this.dataSource.data.map(row => ({ ...row, selected: checked }));
        this.isAllSelected = checked;
        this.isIndeterminate = false;
    }


    toggleFilter() {
        this.showFilter = !this.showFilter;
    }


}
