import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { Subscription } from 'rxjs';
import { PaginatorComponent } from '../../../../../../_metronic/shared/crud-table/components/paginator/paginator.component';
import { PaginatorState } from '../../../../../../_metronic/shared/crud-table/models/paginator.model';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { AssetTypeService } from '../Service/asset-type.service';
import { AssetTypeDTO } from '../Model/asset-type.model';
import { AssetTypeEditDialogComponent } from '../asset-type-edit-dialog/asset-type-edit-dialog.component';
import { AssetTypeImportDialogComponent } from '../asset-type-import-dialog/asset-type-import-dialog.component';
import { SortIconComponent } from '../../../../../../shared/crud-table/components/sort-icon/sort-icon.component';

@Component({
    selector: 'app-asset-type-list',
    templateUrl: './asset-type-list.component.html',
    standalone: true,
    imports: [
        CommonModule, SortIconComponent,
        FormsModule,
        ReactiveFormsModule,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatInputModule,
        MatDialogModule,
        MatCheckboxModule,
        PaginatorComponent,
    ],
})
export class AssetTypeListComponent implements OnInit, OnDestroy {
    displayedColumns: string[] = ['stt', 'maLoai', 'tenLoai', 'trangThai', 'thaotac'];
    searchGroup: FormGroup;
    paginator = new PaginatorState();
    showFilter = true;
    filteredData: AssetTypeDTO[] = [];
    isLoading = false;
    private subscriptions: Subscription[] = [];
    dataSource: MatTableDataSource<AssetTypeDTO> = new MatTableDataSource();
    sorting: { column: string; direction: 'asc' | 'desc' | '' } = { column: '', direction: '' };


    constructor(
        private fb: FormBuilder,
        public service: AssetTypeService,
        private layoutUtilsService: LayoutUtilsService,
        public dialog: MatDialog
    ) {
        this.searchGroup = this.fb.group({ searchTerm: [''] });
    }

    ngOnInit(): void {
        this.paginator.page = 1;
        this.service.getAll();

        const sub1 = this.service.isLoading$.subscribe(val => (this.isLoading = val));
        const sub2 = this.service.items$.subscribe((data: AssetTypeDTO[]) => {
            this.filteredData = data;
            this.dataSource.data = data.slice(0, this.paginator.pageSize);
            this.paginator.total = data.length;
        });

        this.subscriptions.push(sub1, sub2);
        this.searchGroup.valueChanges.subscribe(() => this.applyFilters());
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach(s => s.unsubscribe());
    }

    create(): void {
        const dialogRef = this.dialog.open(AssetTypeEditDialogComponent, {
            width: '900px',
            data: { item: null },
        });

        const instance = dialogRef.componentInstance;
        instance.reloadList.subscribe(() => {
            this.service.getAll();
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 1) this.service.getAll();
        });
    }

    update(item: AssetTypeDTO): void {
        const dialogRef = this.dialog.open(AssetTypeEditDialogComponent, {
            width: '900px',
            data: { item },
            panelClass: 'custom-mdc-dialog'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 1) this.service.getAll();
        });
    }

    delete(item: AssetTypeDTO): void {
        const popup = this.layoutUtilsService.deleteElement(
            'Hủy hiệu lực loại tài sản',
            `Bạn có chắc chắn muốn hủy hiệu lực loại tài sản "${item.tenLoai}" không?`,
            'Đang hủy...',
            'Hủy'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                this.service.delete(item.idLoaiTS).subscribe(() => {
                    this.layoutUtilsService.showActionNotification('Xóa thành công', MessageType.Delete, 3000);
                    this.service.getAll();
                });
            }
        });
    }

    importData(): void {
        const dialogRef = this.dialog.open(AssetTypeImportDialogComponent, {
            width: '800px',
            panelClass: 'custom-mdc-dialog'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 'imported') {
                this.service.getAll();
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

    applyFilters(): void {
        const searchTerm = this.searchGroup.value.searchTerm?.toLowerCase() || '';
        const allData = this.service['_items$'].getValue() || [];

        let filtered = allData.filter(item =>
            (item.maLoai && item.maLoai.toLowerCase().includes(searchTerm)) ||
            (item.tenLoai && item.tenLoai.toLowerCase().includes(searchTerm))
        );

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

    paginate(event: PaginatorState): void {
        this.paginator = event;
        const start = (this.paginator.page - 1) * this.paginator.pageSize;
        const end = start + this.paginator.pageSize;
        const allData = this.service['_items$'].getValue() || [];
        this.dataSource.data = allData.slice(start, end);
    }

    getHeight(): string {
    return window.innerHeight - 259 + 'px';
  }
}
