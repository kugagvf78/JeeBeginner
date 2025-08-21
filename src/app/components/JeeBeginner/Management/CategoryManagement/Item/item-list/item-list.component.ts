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
import { MatCheckboxModule } from '@angular/material/checkbox';
import { Subscription } from 'rxjs';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { ItemService } from '../Service/item.service';
import { MatHangDTO } from '../Model/item.model';
import { SortDirection } from '../../../../../../_metronic/shared/crud-table/sort.model';
import { PaginatorState } from '../../../../../../_metronic/shared/crud-table/models/paginator.model';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { SortIconComponent } from '../../../../../../shared/crud-table/components/sort-icon/sort-icon.component';
import { PaginatorComponent } from '../../../../../../_metronic/shared/crud-table/components/paginator/paginator.component';
import { ItemTypeService } from '../../ItemTypes/Services/item-type.service';
import { UnitService } from '../../Unit/Service/unit.service';
import { BrandService } from '../../Brand/Service/brand.service';
import { OriginService } from '../../Origin/Service/origin.service';
import { ItemImportDialogComponent } from '../item-import-dialog/item-import-dialog.component';
@Component({
    selector: 'app-mat-hang-list',
    templateUrl: './item-list.component.html',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatTableModule,
        MatButtonModule,
        MatCheckboxModule,
        MatIconModule,
        MatInputModule,
        MatDialogModule, SortIconComponent,
        PaginatorComponent
    ]
})
export class ItemListComponent implements OnInit, OnDestroy {
    displayedColumns: string[] = [
        'select',
        'stt',
        'hinhAnh',
        'maHang',
        'tenMatHang',
        'soKyTinhKhauHaoToiThieu',
        'soKyTinhKhauHaoToiDa',
        'thaotac'
    ];
    loaiMatHangList: any[] = [];
    donViTinhList: any[] = [];
    brandList: any[] = [];
    originList: any[] = [];
    filterGroup!: FormGroup;
    searchGroup!: FormGroup;
    sorting: { column: string; direction: SortDirection } = { column: '', direction: '' };
    paginator = new PaginatorState();
    showFilter = true;
    isLoading = false;
    private subscriptions: Subscription[] = [];
    isAllSelected = false;
    isIndeterminate = false;
    filteredData: MatHangDTO[] = [];
    fullData: MatHangDTO[] = [];
    dataSource: MatTableDataSource<MatHangDTO> = new MatTableDataSource();

    constructor(
        private fb: FormBuilder,
        public service: ItemService,
        private layoutUtilsService: LayoutUtilsService,
        public dialog: MatDialog,
        private router: Router,
        private itemTypeService: ItemTypeService,
        private unitService: UnitService,
        private brandService: BrandService,
        private originService: OriginService
    ) {
        this.filterGroup = this.fb.group({ status: ['-1'] });
        this.searchGroup = this.fb.group({ searchTerm: [''] });
        this.filterGroup = this.fb.group({
            status: ['-1'],
            loaiMatHang: [''],
            donViTinh: [''],
            nhanHieu: [''],
            xuatXu: ['']
        });
    }

    ngOnInit(): void {
        this.loadData();

        this.itemTypeService.getAll();
        this.unitService.getAll();
        this.brandService.getAll();
        this.originService.getAll();

        this.itemTypeService.items$.subscribe(res => this.loaiMatHangList = res || []);
        this.unitService.items$.subscribe(res => this.donViTinhList = res || []);
        this.brandService.items$.subscribe(res => this.brandList = res || []);
        this.originService.items$.subscribe(res => this.originList = res || []);

        const sub1 = this.service.isLoading$.subscribe(val => this.isLoading = val);
        const sub2 = this.service.items$.subscribe((data: any) => {
            const arr: MatHangDTO[] = Array.isArray(data) ? data : data?.data || [];
            this.fullData = arr.map(item => ({ ...item, selected: false }));
            this.paginator.total = this.fullData.length;
            this.applyPagination();
        });

        this.service.items$.subscribe((data: any) => {
            const arr: MatHangDTO[] = Array.isArray(data) ? data : data?.data || [];
            this.filteredData = arr.map((item: MatHangDTO) => ({ ...item, selected: false }));
            this.dataSource.data = this.filteredData.slice(0, this.paginator.pageSize);
            this.paginator.total = arr.length;
            this.updateHeaderCheckboxState();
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
        this.router.navigate(['/category/item-edit/new']);
    }

    update(item: MatHangDTO): void {
        this.router.navigate(['/category/item-edit', item.rowGuid]);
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
            `Bạn có chắc chắn muốn xóa ${selectedItems.length} mặt hàng đã chọn?`,
            'Đang xóa...',
            'Xóa'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                selectedItems.forEach(item => {
                    this.service.delete(item.idMH).subscribe(() => {
                        this.layoutUtilsService.showActionNotification(
                            'Xóa thành công',
                            MessageType.Delete,
                            3000,
                            true,
                            false
                        );
                        this.loadData();
                    });
                });
            }
        });
    }


    delete(item: MatHangDTO): void {
        const popup = this.layoutUtilsService.deleteElement(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa mặt hàng "${item.tenMatHang}" không?`,
            'Đang xóa...',
            'Xóa'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                this.service.delete(item.idMH).subscribe(() => {
                    this.layoutUtilsService.showActionNotification(
                        'Xóa thành công',
                        MessageType.Delete,
                        3000,
                        true,
                        false
                    );
                    this.loadData();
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

        // Slice dữ liệu dựa vào trang hiện tại
        this.dataSource.data = this.fullData.slice(start, end);

        // Cập nhật trạng thái checkbox
        this.updateHeaderCheckboxState();
    }


    getHeight(): string {
    return window.innerHeight - 259 + 'px';
  }

    applyFilters(): void {
        const searchTerm = this.searchGroup.value.searchTerm?.toLowerCase() || '';
        const status = this.filterGroup.value.status;
        const loaiMatHang = this.filterGroup.value.loaiMatHang;
        const donViTinh = this.filterGroup.value.donViTinh;
        const nhanHieu = this.filterGroup.value.nhanHieu;
        const xuatXu = this.filterGroup.value.xuatXu;

        let filtered = this.fullData.filter(item => {
            const matchesSearch = JSON.stringify(item).toLowerCase().includes(searchTerm);
            const matchesStatus =
                status === '-1' ||
                (status === '0' && !item.isDel) ||
                (status === '1' && item.isDel);

            const matchesLoaiMatHang = !loaiMatHang || item.idLMH === +loaiMatHang;
            const matchesDonViTinh = !donViTinh || item.idDVT === +donViTinh;
            const matchesNhanHieu = !nhanHieu || item.idNhanHieu === +nhanHieu;
            const matchesXuatXu = !xuatXu || item.idXuatXu === +xuatXu;

            return matchesSearch && matchesStatus && matchesLoaiMatHang && matchesDonViTinh && matchesNhanHieu && matchesXuatXu;
        });

        if (this.sorting.column) {
            filtered = filtered.sort((a: any, b: any) => {
                const valueA = a[this.sorting.column];
                const valueB = b[this.sorting.column];
                if (valueA == null || valueB == null) return 0;
                return this.sorting.direction === 'asc'
                    ? String(valueA).localeCompare(String(valueB))
                    : String(valueB).localeCompare(String(valueA));
            });
        }

        this.filteredData = filtered;
        this.paginator.total = filtered.length;

        const start = (this.paginator.page - 1) * this.paginator.pageSize;
        const end = start + this.paginator.pageSize;
        this.dataSource.data = filtered.slice(start, end);
    }

    toggleSelectAll(event: any): void {
        const checked = event.checked;
        this.filteredData = this.filteredData.map(item => ({
            ...item,
            selected: checked
        }));
        const start = (this.paginator.page - 1) * this.paginator.pageSize;
        const end = start + this.paginator.pageSize;
        this.dataSource.data = this.filteredData.slice(start, end);
        this.updateHeaderCheckboxState();
    }

    updateHeaderCheckboxState(): void {
        const total = this.dataSource.data.length;
        const selected = this.dataSource.data.filter(item => item.selected).length;

        this.isAllSelected = selected === total && total > 0;
        this.isIndeterminate = selected > 0 && selected < total;
    }


    toggleFilter(): void {
        this.showFilter = !this.showFilter;
    }

    importData(): void {
        const dialogRef = this.dialog.open(ItemImportDialogComponent, {
            width: '800px',
            panelClass: 'custom-mdc-dialog'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 'imported') {
                this.service.getAll();
            }
        });
    }
}