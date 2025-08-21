import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { GroupService } from '../../Service/group.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { SortIconComponent } from '../../../../../../../shared/crud-table/components/sort-icon/sort-icon.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { LayoutUtilsService } from '../../../../../_core/utils/layout-utils.service';
import { GroupPermitEditDialogComponent } from '../group-permit-edit/group-permit-edit-dialog.component';
import { GroupAccount, GroupPermit } from '../../Model/group.model';
import { PaginatorState } from '../../../../../../../_metronic/shared/crud-table';
import { PaginatorComponent } from '../../../../../../../_metronic/shared/crud-table/components/paginator/paginator.component';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-group-permit',
    templateUrl: './group-permit.component.html',
    styleUrls: ['./group-permit.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        MatCheckboxModule,
        FormsModule,
        ReactiveFormsModule,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatInputModule,
        MatDialogModule,
        MatSlideToggleModule,
        SortIconComponent,
        PaginatorComponent
    ]
})
export class GroupPermitPageComponent implements OnInit, OnDestroy {
    @Input() groupId!: number;
    groupName?: string;
    displayedColumns = ['stt', 'idPermit', 'permissionName', 'edit', 'thaotac'];
    editModePermitId: number | null = null;
    dataSource = new MatTableDataSource<any>();
    paginator = new PaginatorState();
    filteredData: GroupPermit[] = [];
    fullData: GroupPermit[] = [];
    private subscriptions: Subscription[] = [];

    constructor(
        private service: GroupService,
        private route: ActivatedRoute,
        private dialog: MatDialog,
        private layoutUtilsService: LayoutUtilsService
    ) {
        this.paginator.page = 1; // Khởi tạo trang mặc định
        this.paginator.pageSize = 10; // Kích thước trang mặc định, có thể điều chỉnh
    }

    ngOnInit() {
        this.route.paramMap.subscribe(params => {
            const idStr = params.get('id');
            if (!idStr) return;
            this.groupId = Number(idStr);
            this.loadData();
        });
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach(s => s.unsubscribe());
    }

    loadData() {
        this.service.getPermitsByGroup(this.groupId).subscribe(data => {
            this.fullData = data.map(p => ({
                id_Permit: p.id_Permit,
                tenQuyen: p.tenquyen,
                edit: p.edit
            }) as GroupPermit);
            this.paginator.total = this.fullData.length;
            this.applyFilters();
        });
    }

    back() {
        history.back();
    }

    create(): void {
        const dialogRef = this.dialog.open(GroupPermitEditDialogComponent, {
            width: '800px',
            panelClass: 'custom-mdc-dialog',
            data: {
                isEditMode: false,
                groupId: this.groupId
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 'saved') {
                this.loadData();
            }
        });
    }

    update(item: any): void {
        const normalizedItem: GroupPermit = {
            id_Permit: item.id_Permit || item.idPermit,
            tenQuyen: item.tenquyen || item.permissionName,
            edit: item.edit,
            id_Group: this.groupId
        };
        console.log('Item normalized:', normalizedItem);

        const dialogRef = this.dialog.open(GroupPermitEditDialogComponent, {
            width: '800px',
            panelClass: 'custom-mdc-dialog',
            data: {
                item: normalizedItem,
                isEditMode: true,
                groupId: this.groupId
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 'saved') {
                this.loadData();
            }
        });
    }

    toggleEdit(permitId: number, currentEdit: boolean) {
        if (this.editModePermitId === permitId) {
            this.service.updatePermitInGroup(this.groupId, permitId, !currentEdit).subscribe(() => {
                this.loadData();
                this.editModePermitId = null;
                this.layoutUtilsService.showActionNotification(
                    'Cập nhật trạng thái chỉnh sửa thành công',
                    2,
                    3000
                );
            }, error => {
                this.layoutUtilsService.showError(
                    'Cập nhật trạng thái chỉnh sửa thất bại',
                );
            });
        }
    }

    deletePermit(permitId: number) {
        const popup = this.layoutUtilsService.deleteElement(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa nhóm tài khoản này không?`,
            'Đang xóa...',
            'Xóa'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                if (res === true) {
                    this.service.removePermitFromGroup(this.groupId, permitId).subscribe(() => {
                        this.loadData();
                        this.layoutUtilsService.showActionNotification(
                            'Xóa quyền thành công',
                            1,
                            3000
                        );
                    }, error => {
                        this.layoutUtilsService.showActionNotification(
                            'Xóa quyền thất bại',
                            3,
                            3000,
                            true
                        );
                    });
                }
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

    applyFilters(): void {
        const searchTerm = ''; // Có thể thêm form search nếu cần
        let filtered = [...this.fullData];

        // Lọc theo searchTerm (nếu có)
        if (searchTerm) {
            filtered = filtered.filter(item =>
                (item.id_Permit?.toString().toLowerCase().includes(searchTerm) || false) ||
                (item.tenQuyen?.toLowerCase().includes(searchTerm) || false)
            );
        }

        this.filteredData = filtered;
        this.paginator.total = filtered.length;
        this.applyPagination();
    }

    getHeight(): string {
        return window.innerHeight - 259 + 'px'; // Điều chỉnh chiều cao phù hợp
    }
}