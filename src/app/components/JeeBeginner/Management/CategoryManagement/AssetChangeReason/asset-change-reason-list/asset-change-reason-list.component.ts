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
import { AssetChangeReasonService } from '../Service/asset-change-reason.service';
import { AssetChangeReasonDTO } from '../Model/asset-change-reason.model';
import { AssetChangeReasonEditDialogComponent } from '../asset-change-reason-edit/asset-change-reason-edit.component';
import { AssetChangeReasonImportDialogComponent } from '../asset-change-reason-import/asset-change-reason-import.component';
import { SortIconComponent } from '../../../../../../shared/crud-table/components/sort-icon/sort-icon.component';

@Component({
    selector: 'app-asset-change-reason-list',
    templateUrl: './asset-change-reason-list.component.html',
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
export class AssetChangeReasonListComponent implements OnInit, OnDestroy {
    displayedColumns: string[] = ['stt', 'loaiTangGiam', 'maTangGiam', 'tenTangGiam', 'trangThai', 'thaotac'];
    searchGroup: FormGroup;
    paginator = new PaginatorState();
    showFilter = true;
    filteredData: AssetChangeReasonDTO[] = [];
    isLoading = false;
    private subscriptions: Subscription[] = [];
    dataSource: MatTableDataSource<AssetChangeReasonDTO> = new MatTableDataSource();
    sorting: { column: string; direction: 'asc' | 'desc' | '' } = { column: '', direction: '' };

    constructor(
        private fb: FormBuilder,
        public service: AssetChangeReasonService,
        private layoutUtilsService: LayoutUtilsService,
        public dialog: MatDialog
    ) {
        this.searchGroup = this.fb.group({ searchTerm: [''] });
    }

    ngOnInit(): void {
        this.paginator.page = 1;
        this.service.getAll();

        const sub1 = this.service.isLoading$.subscribe(val => (this.isLoading = val));
        const sub2 = this.service.items$.subscribe((data: AssetChangeReasonDTO[]) => {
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
        const dialogRef = this.dialog.open(AssetChangeReasonEditDialogComponent, {
            width: '1000px',
            data: { item: null },
        });

        const compInstance = dialogRef.componentInstance;
        compInstance.reloadList.subscribe(() => {
            this.service.getAll();  // ✅ Reload danh sách ngay lập tức
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 1) this.service.getAll();
        });
    }

    importData(): void {
        const dialogRef = this.dialog.open(AssetChangeReasonImportDialogComponent, {
            width: '800px',
            panelClass: 'custom-mdc-dialog'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 'imported') {
                this.service.getAll();
            }
        });
    }

    update(item: AssetChangeReasonDTO): void {
        const dialogRef = this.dialog.open(AssetChangeReasonEditDialogComponent, {
            width: '1000px',
            data: { item },
            panelClass: 'custom-mdc-dialog'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 1) this.service.getAll();
        });
    }

    delete(item: AssetChangeReasonDTO): void {
        const popup = this.layoutUtilsService.deleteElement(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa lý do "${item.tenTangGiam}" không?`,
            'Đang xóa...',
            'Xóa'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                this.service.delete(item.idRow).subscribe(() => {
                    this.layoutUtilsService.showActionNotification('Xóa thành công', MessageType.Delete, 3000);
                    this.service.getAll();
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

    applyFilters(): void {
        const searchTerm = this.searchGroup.value.searchTerm?.toLowerCase() || '';
        const allData = this.service['_items$'].getValue() || [];

        let filtered = allData.filter(item =>
            (item.maTangGiam && item.maTangGiam.toLowerCase().includes(searchTerm)) ||
            (item.tenTangGiam && item.tenTangGiam.toLowerCase().includes(searchTerm))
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
