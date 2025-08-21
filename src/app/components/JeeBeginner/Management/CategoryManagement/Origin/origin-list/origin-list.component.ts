import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { OriginService } from '../Service/origin.service';
import { XuatXuDTO } from '../Model/origin.model';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { OriginEditDialogComponent } from '../origin-edit-dialog/origin-edit-dialog.component';
import { PaginatorState } from '../../../../../../_metronic/shared/crud-table/models/paginator.model';
import { SortDirection } from '../../../../../../_metronic/shared/crud-table/sort.model';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule } from '@angular/material/dialog';
import { PaginatorComponent } from '../../../../../../shared/crud-table/components/paginator/paginator.component';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { SortIconComponent } from '../../../../../../shared/crud-table/components/sort-icon/sort-icon.component';
import { EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-origin-list',
  templateUrl: './origin-list.component.html',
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
export class OriginListComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = ['select', 'stt', 'tenXuatXu', 'thaotac'];
  filterGroup: FormGroup;
  searchGroup: FormGroup;
  sorting = { column: '', direction: '' as SortDirection };
  paginator = new PaginatorState();
  showFilter = true;
  filteredData: XuatXuDTO[] = [];
  isLoading = false;
  private subscriptions: Subscription[] = [];
  dataSource: MatTableDataSource<XuatXuDTO> = new MatTableDataSource();

  // Checkbox header state
  isAllSelected = false;
  isIndeterminate = false;

  constructor(
    private fb: FormBuilder,
    public service: OriginService,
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
    this.subscriptions.push(
      this.service.isLoading$.subscribe(val => (this.isLoading = val)),
      this.service.items$.subscribe(data => {
        const arr = Array.isArray(data) ? data : [];
        this.filteredData = arr.map(item => ({ ...item, selected: false }));
        this.dataSource.data = this.filteredData.slice(0, this.paginator.pageSize);
        this.paginator.total = arr.length;
        this.updateHeaderCheckboxState();
      })
    );
    this.searchGroup.valueChanges.subscribe(() => this.applyFilters());
    this.filterGroup.valueChanges.subscribe(() => this.applyFilters());
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  create(): void {
    const dialogRef = this.dialog.open(OriginEditDialogComponent, {
      width: '800px',
      data: { item: null }
    });
    dialogRef.componentInstance.reloadList.subscribe(() => this.service.getAll());
    dialogRef.afterClosed().subscribe(res => {
      if (res?.status === 1) this.service.getAll();
    });
  }

  update(item: XuatXuDTO): void {
    const dialogRef = this.dialog.open(OriginEditDialogComponent, {
      width: '800px',
      data: { item }
    });
    dialogRef.afterClosed().subscribe(res => {
      if (res?.status === 1) this.service.getAll();
    });
  }

  delete(item: XuatXuDTO): void {
    const popup = this.layoutUtilsService.deleteElement(
      'Xác nhận xóa',
      `Bạn có chắc chắn muốn xóa xuất xứ "${item.tenXuatXu}" không?`,
      'Đang xóa...',
      'Xóa'
    );
    popup.afterClosed().subscribe(res => {
      if (res) {
        this.service.delete(item.idXuatXu).subscribe(() => {
          this.layoutUtilsService.showActionNotification('Xóa thành công', MessageType.Delete, 3000);
          this.service.getAll();
        });
      }
    });
  }

  applyFilters(): void {
    const searchTerm = this.searchGroup.value.searchTerm?.toLowerCase() || '';
    const status = this.filterGroup.value.status;
    const allData = this.service['_items$'].getValue() || [];

    const filtered = allData.filter(item => {
      const matchesSearch = item.tenXuatXu?.toLowerCase().includes(searchTerm);
      const matchesStatus =
        status === '-1' ||
        (status === '0' && !item.isDel) ||
        (status === '1' && item.isDel);
      return matchesSearch && matchesStatus;
    });

    this.filteredData = filtered.map(item => ({ ...item, selected: false }));
    this.paginator.total = filtered.length;
    const start = (this.paginator.page - 1) * this.paginator.pageSize;
    const end = start + this.paginator.pageSize;
    this.dataSource.data = this.filteredData.slice(start, end);
    this.updateHeaderCheckboxState();
  }

  sort(column: string): void {
    this.sorting.direction = this.sorting.column === column && this.sorting.direction === 'asc' ? 'desc' : 'asc';
    this.sorting.column = column;

    const sorted = [...this.filteredData].sort((a, b) => {
      const va = (a as any)[column];
      const vb = (b as any)[column];
      return this.sorting.direction === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });

    const start = (this.paginator.page - 1) * this.paginator.pageSize;
    const end = start + this.paginator.pageSize;
    this.dataSource.data = sorted.slice(start, end);
  }

  paginate(event: PaginatorState): void {
    this.paginator = event;
    const start = (event.page - 1) * event.pageSize;
    const end = start + event.pageSize;
    const allData = this.filteredData || [];
    this.dataSource.data = allData.slice(start, end);
    this.updateHeaderCheckboxState();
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
      `Bạn có chắc chắn muốn xóa ${selectedItems.length} xuất xứ đã chọn?`,
      'Đang xóa...',
      'Xóa'
    );

    popup.afterClosed().subscribe(res => {
      if (res) {
        selectedItems.forEach(item => {
          this.service.delete(item.idXuatXu).subscribe(() => {
            this.layoutUtilsService.showActionNotification('Xóa thành công', MessageType.Delete, 3000);
            this.service.getAll();
          });
        });
      }
    });
  }

  getHeight(): string {
    return window.innerHeight - 259 + 'px';
  }

  toggleFilter(): void {
    this.showFilter = !this.showFilter;
  }

  viewDetail(item: XuatXuDTO): void {
    this.router.navigate(['/category/origin/detail', item.idXuatXu]);
  }
}
