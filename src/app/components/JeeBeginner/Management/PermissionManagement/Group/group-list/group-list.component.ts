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
import { GroupService } from '../Service/group.service';
import { GroupDTO } from '../Model/group.model';
import { SortDirection } from '../../../../../../_metronic/shared/crud-table/sort.model';
import { PaginatorState } from '../../../../../../_metronic/shared/crud-table/models/paginator.model';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { SortIconComponent } from '../../../../../../shared/crud-table/components/sort-icon/sort-icon.component';
import { PaginatorComponent } from '../../../../../../_metronic/shared/crud-table/components/paginator/paginator.component';
import { GroupEditDialogComponent } from '../group-edit-dialog/group-edit-dialog.component';
import { MatMenuModule } from '@angular/material/menu';

@Component({
    selector: 'app-group-list',
    templateUrl: './group-list.component.html',
    styleUrls: ['group-list.component.scss'],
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
        PaginatorComponent,
        MatMenuModule
    ]
})
export class GroupListComponent implements OnInit, OnDestroy {
    displayedColumns: string[] = ['stt', 'idgroup', 'groupname', 'isAdmin', 'accountcount', 'permitcount', 'thaotac'];
    filterGroup: FormGroup;
    searchGroup: FormGroup;
    sorting: { column: string; direction: SortDirection } = { column: '', direction: '' };
    paginator = new PaginatorState();
    showFilter = true;
    isLoading = false;
    private subscriptions: Subscription[] = [];
    filteredData: GroupDTO[] = [];
    fullData: GroupDTO[] = [];
    dataSource: MatTableDataSource<GroupDTO> = new MatTableDataSource();

    constructor(
        private fb: FormBuilder,
        public service: GroupService,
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
        const sub2 = this.service.groups$.subscribe((data: GroupDTO[]) => {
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
        console.time('loadData');
        this.service.getAll().subscribe({
            next: (res) => {
                console.timeEnd('loadData'); // đóng timer
                console.log('Số lượng group:', res.length);
            },
            error: (err) => {
                this.layoutUtilsService.showError('Lỗi khi tải dữ liệu nhóm');
                console.error(err);

            }
        });
    }

    create(): void {
        const dialogRef = this.dialog.open(GroupEditDialogComponent, {
            width: '800px',
            panelClass: 'custom-mdc-dialog'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 'saved') {
                this.loadData();
            }
        });
    }

    update(item: GroupDTO): void {
        const dialogRef = this.dialog.open(GroupEditDialogComponent, {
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
                this.loadData();
            }
        });
    }

    delete(item: GroupDTO): void {
        const popup = this.layoutUtilsService.deleteElement(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa nhóm "${item.groupName}" không?`,
            'Đang xóa...',
            'Xóa'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                this.service.delete(item.id_group).subscribe({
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
                            err?.error?.message || 'Có lỗi xảy ra khi xóa nhóm.',
                        );
                    }
                });
            }
        });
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
        let filtered = [...this.fullData];

        filtered = filtered.filter(item =>
            (item.id_group?.toString().toLowerCase().includes(searchTerm) || false) ||
            (item.groupName?.toLowerCase()?.includes(searchTerm) || false) ||
            (item.isAdmin?.toString().toLowerCase().includes(searchTerm) || false) ||
            (item.accountCount?.toString().toLowerCase().includes(searchTerm) || false) ||
            (item.permitCount?.toString().toLowerCase().includes(searchTerm) || false)
        );

        if (this.sorting.column && this.sorting.direction) {
            filtered.sort((a, b) => {
                const valueA = a[this.sorting.column as keyof GroupDTO] ?? '';
                const valueB = b[this.sorting.column as keyof GroupDTO] ?? '';

                if (!isNaN(Number(valueA)) && !isNaN(Number(valueB))) {
                    return this.sorting.direction === 'asc'
                        ? Number(valueA) - Number(valueB)
                        : Number(valueB) - Number(valueA);
                }

                return this.sorting.direction === 'asc'
                    ? String(valueA).localeCompare(String(valueB))
                    : String(valueB).localeCompare(String(valueA));
            });
        }

        this.filteredData = filtered;
        this.paginator.total = filtered.length;
        this.applyPagination();
    }

    goAccountList(group: any) {
        console.log('goAccountList group =', group);
        this.router.navigate(['/permission/group-account', group.id_group]);
    }

    goPermitList(group: any) {
        console.log('goAccountList group =', group);
        this.router.navigate(['/permission/group-permit', group.id_group]);
    }
}
