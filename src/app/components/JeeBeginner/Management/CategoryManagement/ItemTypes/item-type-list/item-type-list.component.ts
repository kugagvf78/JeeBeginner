import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ItemTypeService } from '../Services/item-type.service';
import { LoaiMatHangModel, LoaiMatHangDTO } from '../Model/item-type.model';
import { Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { SortIconComponent } from '../../../../../../shared/crud-table/components/sort-icon/sort-icon.component';
import { SortDirection } from '../../../../../../_metronic/shared/crud-table/sort.model';
import { PaginatorState } from '../../../../../../_metronic/shared/crud-table/models/paginator.model';
import { PaginatorComponent } from '../../../../../../_metronic/shared/crud-table/components/paginator/paginator.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { ItemTypeEditPageComponent } from '../item-type-edit-page/item-type-edit-page.component';
import { Subscription } from 'rxjs';
import { MatCheckboxModule } from '@angular/material/checkbox';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-item-type-list',
  templateUrl: './item-type-list.component.html',
  standalone: true,
  imports: [
    MatTableModule,
    MatButtonModule, MatCheckboxModule,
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
export class ItemTypeListComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = [
    'select', 'stt', 'tenLMH', 'parent', 'doUuTien', 'mota', 'thaotac'
  ];
  filterGroup: FormGroup;
  searchGroup: FormGroup;
  fullData: LoaiMatHangDTO[] = [];
  filteredData: LoaiMatHangDTO[] = [];

  sorting: { column: string; direction: SortDirection } = { column: '', direction: '' };
  paginator = new PaginatorState();
  showFilter = true;

  isLoading = false;
  private subscriptions: Subscription[] = [];
  dataSource: MatTableDataSource<LoaiMatHangDTO> = new MatTableDataSource();
  isAllSelected = false;
  isIndeterminate = false;


  constructor(
    private fb: FormBuilder,
    public service: ItemTypeService,
    private layoutUtilsService: LayoutUtilsService,
    public dialog: MatDialog,
    private router: Router
  ) {
    this.filterGroup = this.fb.group({ status: ['-1'] });
    this.searchGroup = this.fb.group({ searchTerm: [''] });
  }

  ngOnInit(): void {
    this.loadData();

    const sub1 = this.service.isLoading$.subscribe(val => this.isLoading = val);
    const sub2 = this.service.items$.subscribe(data => {
      this.fullData = data.map(item => {
        const parent = item.idLMHParent ? data.find(x => x.idLMH === item.idLMHParent) : null;
        return { ...item, parentName: parent ? parent.tenLMH : '' } as LoaiMatHangDTO & { parentName?: string };
      });

      // set tổng rồi áp dụng filter + paginate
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
    this.router.navigate(['/category/item-type-edit/new']);
  }

  update(item: LoaiMatHangDTO): void {
    this.router.navigate(['/category/item-type-edit', item.rowGuid]);
  }

  delete(item: LoaiMatHangDTO): void {
    const popup = this.layoutUtilsService.deleteElement(
      'Xác nhận xóa',
      `Bạn có chắc chắn muốn xóa loại mặt hàng "${item.tenLMH}" không?`,
      'Đang xóa...',
      'Xóa'
    );

    popup.afterClosed().subscribe(res => {
      if (res) {
        this.service.delete(item.rowGuid).subscribe(() => {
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

    this.dataSource.data = [...this.dataSource.data].sort((a, b) => {
      const valueA = (a as any)[column];
      const valueB = (b as any)[column];
      if (valueA == null || valueB == null) return 0;
      return this.sorting.direction === 'asc'
        ? String(valueA).localeCompare(String(valueB))
        : String(valueB).localeCompare(String(valueA));
    });
  }

  paginate(event: PaginatorState): void {
    this.paginator = event;
    this.applyPagination();
  }

  getHeight(): string {
    return window.innerHeight - 259 + 'px';
  }

  applyFilters(): void {
    const searchTerm = this.searchGroup.value.searchTerm?.toLowerCase() || '';
    const status = this.filterGroup.value.status;

    this.filteredData = this.fullData.filter(d => {
      const combined = `${d.tenLMH || ''} ${d.parentName || ''} ${d.mota || ''} ${d.doUuTien ?? ''}`.toLowerCase();
      const matchesSearch = combined.includes(searchTerm);
      const matchesStatus =
        status === '-1' ||
        (status === '0' && !d.isDel) ||
        (status === '1' && d.isDel);
      return matchesSearch && matchesStatus;
    });

    this.paginator.total = this.filteredData.length;
    this.applyPagination();
  }

  applyPagination(): void {
    const start = (this.paginator.page - 1) * this.paginator.pageSize;
    const end = start + this.paginator.pageSize;
    this.dataSource.data = this.filteredData.slice(start, end);
  }

  updateHeaderCheckboxState(): void {
    const total = this.filteredData.length;
    const selected = this.filteredData.filter(r => (r as any).selected).length;
    this.isAllSelected = total > 0 && selected === total;
    this.isIndeterminate = selected > 0 && selected < total;
  }

  toggleSelectAll(event: any): void {
    const checked = event.checked;
    this.filteredData.forEach(r => (r as any).selected = checked);
    this.applyPagination();
    this.isAllSelected = checked;
    this.isIndeterminate = false;
  }

  toggleFilter() {
    this.showFilter = !this.showFilter;
  }

  exportExcel() {
    const selectedInFilter = this.filteredData.filter((i: any) => i.selected);
    const pool = selectedInFilter.length > 0 ? selectedInFilter : this.filteredData;

    const rows = pool.map((r, idx) => ({
      STT: idx + 1,
      'Tên loại mặt hàng': r.tenLMH,
      'Loại mặt hàng cha': (r as any).parentName || '',
      'Độ ưu tiên': r.doUuTien ?? '',
      'Mô tả': r.mota ?? ''
    }));

    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(rows);
    const wb: XLSX.WorkBook = { Sheets: { data: ws }, SheetNames: ['data'] };
    const buffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([buffer], { type: 'application/octet-stream' });
    saveAs(blob, 'LoaiMatHang.xlsx');
  }
}