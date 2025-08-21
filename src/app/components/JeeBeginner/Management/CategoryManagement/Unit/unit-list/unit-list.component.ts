import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { UnitService } from '../Service/unit.service';
import { DonViTinhDTO } from '../Model/unit.model';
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
import { UnitEditDialogComponent } from '../unit-edit-dialog/unit-edit-dialog.component';
import { Subscription } from 'rxjs';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
    selector: 'app-don-vi-tinh-list',
    templateUrl: './unit-list.component.html',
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
        PaginatorComponent
    ],
})
export class UnitListComponent implements OnInit, OnDestroy {
    displayedColumns: string[] = ['select', 'stt', 'tenDVT', 'thaotac'];
    filterGroup: FormGroup;
    searchGroup: FormGroup;
    sorting: { column: string; direction: SortDirection } = { column: '', direction: '' };
    paginator = new PaginatorState();
    showFilter = true;
    filteredData: DonViTinhDTO[] = [];
    isLoading = false;
    private subscriptions: Subscription[] = [];
    dataSource: MatTableDataSource<DonViTinhDTO> = new MatTableDataSource();
    isAllSelected = false;
    isIndeterminate = false;

    constructor(
        private fb: FormBuilder,
        public service: UnitService,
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
            this.paginator.page = 1;
            this.paginator.total = arr.length;
            this.applyPagination();           // ⬅️ thay vì: this.dataSource.data = arr.slice(0, this.paginator.pageSize);
        });
        this.subscriptions.push(sub1, sub2);
        this.searchGroup.valueChanges.subscribe(() => this.applyFilters());
        this.filterGroup.valueChanges.subscribe(() => this.applyFilters());
    }


    ngOnDestroy(): void {
        this.subscriptions.forEach(s => s.unsubscribe());
    }

    create(): void {
        const dialogRef = this.dialog.open(UnitEditDialogComponent, {
            width: '800px',
            data: { item: null }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 1) {
                this.service.getAll();
            }
        });
    }

    update(item: DonViTinhDTO): void {
        const dialogRef = this.dialog.open(UnitEditDialogComponent, {
            width: '800px',
            data: { item }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 1) {
                this.service.getAll();
            }
        });
    }

    delete(item: DonViTinhDTO): void {
        const popup = this.layoutUtilsService.deleteElement(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa đơn vị tính "${item.tenDVT}" không?`,
            'Đang xóa...',
            'Xóa'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                this.service.delete(item.idDVT).subscribe(() => {
                    this.layoutUtilsService.showActionNotification(
                        'Xóa thành công',
                        MessageType.Delete,
                        3000,
                        true,
                        false
                    );
                    this.service.getAll();
                });
            }
        });
    }
    get selectedCount(): number {
        return this.dataSource.data.filter(d => d.selected).length;
    }

    get isDeleteDisabled(): boolean {
        return !this.dataSource.data.some(d => d.selected);
    }
    updateHeaderCheckboxState(): void {
        const totalRows = this.dataSource.data.length;
        const selectedRows = this.dataSource.data.filter(row => row.selected).length;

        this.isAllSelected = selectedRows === totalRows && totalRows > 0;
        this.isIndeterminate = selectedRows > 0 && selectedRows < totalRows;
    }

    deleteSelected(): void {
        const selectedItems = this.dataSource.data.filter(d => d.selected);
        if (selectedItems.length === 0) return;

        const popup = this.layoutUtilsService.deleteElement(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa ${selectedItems.length} đơn vị tính đã chọn?`,
            'Đang xóa...',
            'Xóa'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                selectedItems.forEach(item => {
                    this.service.delete(item.idDVT).subscribe(() => {
                        this.layoutUtilsService.showActionNotification(
                            'Xóa thành công',
                            MessageType.Delete,
                            3000,
                            true,
                            false
                        );
                        this.service.getAll();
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

        // ✅ lấy dữ liệu để sort
        const dataToSort = this.filteredData.length
            ? this.filteredData
            : this.service['_items$'].getValue();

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

        // ⬇️ Phân trang trên dữ liệu đã lọc & giữ nguyên reference
        const page = this.filteredData.slice(start, end);
        page.forEach((it: any) => { if (typeof it.selected === 'undefined') it.selected = false; });

        this.dataSource.data = page;
        this.updateHeaderCheckboxState();
    }

    getHeight(): string {
        return window.innerHeight - 259 + 'px';
    }

    applyFilters(): void {
        const searchTerm = this.searchGroup.value.searchTerm?.toLowerCase() || '';
        const status = this.filterGroup.value.status;

        const allData = this.service['_items$'].getValue() || [];

        const filtered = allData.filter(item => {
            const matchesSearch = item.tenDVT?.toLowerCase().includes(searchTerm);
            const matchesStatus =
                status === '-1' ||
                (status === '0' && !item.isDel) ||
                (status === '1' && item.isDel);
            return matchesSearch && matchesStatus;
        });

        this.filteredData = filtered; // ✅ giữ dữ liệu đã lọc để sort
        this.paginator.total = filtered.length;

        const start = (this.paginator.page - 1) * this.paginator.pageSize;
        const end = start + this.paginator.pageSize;
        this.dataSource.data = filtered.slice(start, end);
    }
    private applyPagination(): void {
        const pageSize = this.paginator.pageSize || 10;
        const page = this.paginator.page || 1;
        const start = (page - 1) * pageSize;
        const end = start + pageSize;

        this.dataSource.data = this.filteredData.slice(start, end);

        this.updateHeaderCheckboxState();
    }


    toggleSelectAll(event: any): void {
        const checked = event.checked;
        this.filteredData.forEach((row: any) => row.selected = checked);
        this.applyPagination();   // refresh trang hiện tại
        this.isAllSelected = checked;
        this.isIndeterminate = false;
    }

    toggleFilter() {
        this.showFilter = !this.showFilter;
    }

    exportExcel(): void {
        // ⬇️ Chỉ xuất trong phạm vi đang lọc
        const selectedInFilter = this.filteredData.filter((i: any) => i.selected);
        const dataToExport = selectedInFilter.length > 0 ? selectedInFilter : this.filteredData;

        const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(
            dataToExport.map(d => ({
                'Mã ĐVT': d.idDVT,
                'Tên Đơn Vị Tính': d.tenDVT,
                'Trạng thái': d.isDel ? 'Đã xóa' : 'Hoạt động'
            }))
        );
        const workbook: XLSX.WorkBook = { Sheets: { data: worksheet }, SheetNames: ['data'] };
        const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(blob, 'DonViTinh.xlsx');
    }

}
