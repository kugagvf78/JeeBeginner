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
import { InsurancePartnerService } from '../Service/insurance-partner.service';
import { InsurancePartnerDTO } from '../Model/insurance-partner.model';
import { InsurancePartnerEditDialogComponent } from '../insurance-partner-edit-dialog/insurance-partner-edit-dialog.component';
import { Subscription } from 'rxjs';
import { InsurancePartnerImportDialogComponent } from '../insurance-partner-import-dialog/insurance-partner-import.component';


@Component({
    selector: 'app-insurance-partner-list',
    templateUrl: './insurance-partner-list.component.html',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule, SortIconComponent,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatInputModule,
        MatDialogModule,
        MatCheckboxModule,
        PaginatorComponent,
    ],
})
export class InsurancePartnerListComponent implements OnInit, OnDestroy {
    displayedColumns: string[] = ['stt', 'tenDonVi', 'diaChi', 'soDT', 'nguoiLienHe', 'ghichu', 'thaotac'];
    filterGroup: FormGroup;
    searchGroup: FormGroup;
    sorting: { column: string; direction: SortDirection } = { column: '', direction: '' };
    paginator = new PaginatorState();
    showFilter = true;
    filteredData: InsurancePartnerDTO[] = [];
    isLoading = false;
    private subscriptions: Subscription[] = [];
    dataSource: MatTableDataSource<InsurancePartnerDTO> = new MatTableDataSource();
    

    constructor(
        private fb: FormBuilder,
        public service: InsurancePartnerService,
        private layoutUtilsService: LayoutUtilsService,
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
        const dialogRef = this.dialog.open(InsurancePartnerEditDialogComponent, {
            width: '1000px',
            data: { item: null },
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 1) this.service.getAll();
        });
    }

    update(item: InsurancePartnerDTO): void {
        const dialogRef = this.dialog.open(InsurancePartnerEditDialogComponent, {
            width: '1000px',
            data: { item },
            panelClass: 'custom-mdc-dialog'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 1) this.service.getAll();
        });
    }

    delete(item: InsurancePartnerDTO): void {
        const popup = this.layoutUtilsService.deleteElement(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa đối tác "${item.tenDonVi}" không?`,
            'Đang xóa...',
            'Xóa'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                this.service.delete(item.id_DV).subscribe(() => {
                    this.layoutUtilsService.showActionNotification('Xóa thành công', MessageType.Delete, 3000);
                    this.service.getAll();
                });
            }
        });
    }

    importData(): void {
        const dialogRef = this.dialog.open(InsurancePartnerImportDialogComponent, {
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
            (item.tenDonVi && item.tenDonVi.toLowerCase().includes(searchTerm)) ||
            (item.soDT && item.soDT.toLowerCase().includes(searchTerm)) ||
            (item.nguoiLienHe && item.nguoiLienHe.toLowerCase().includes(searchTerm))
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
