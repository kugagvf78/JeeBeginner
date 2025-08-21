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
import { Subscription } from 'rxjs';
import { SortIconComponent } from '../../../../../../../shared/crud-table/components/sort-icon/sort-icon.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { GroupAccountEditDialogComponent } from '../group-account-edit/group-account-edit-dialog.component';
import { GroupAccount } from '../../Model/group.model';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LayoutUtilsService, MessageType } from '../../../../../_core/utils/layout-utils.service';

@Component({
    selector: 'app-group-account-page',
    templateUrl: './group-account-page.component.html',
    standalone: true,
    imports: [
        MatTooltipModule,
        CommonModule,
        FormsModule,
        MatSlideToggleModule,
        ReactiveFormsModule,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatInputModule,
        MatDialogModule,
        SortIconComponent,
    ]
})
export class GroupAccountPageComponent implements OnInit, OnDestroy {
    @Input() groupId!: number;
    groupName?: string;
    displayedColumns = ['stt', 'rowID', 'username', 'fullname', 'thaotac'];
    dataSource = new MatTableDataSource<GroupAccount>();
    private subscriptions: Subscription[] = [];

    constructor(
        private service: GroupService,
        private route: ActivatedRoute,
        private dialog: MatDialog,
        private layoutUtilsService: LayoutUtilsService
    ) { }

    ngOnInit() {
        const sub = this.route.paramMap.subscribe(params => {
            const idStr = params.get('id');
            if (!idStr) return;
            this.groupId = Number(idStr);
            this.loadData();
        });
        this.subscriptions.push(sub);
    }

    ngOnDestroy() {
        this.subscriptions.forEach(s => s.unsubscribe());
    }

    loadData() {
        // lấy metadata nhóm
        this.service.getById(this.groupId).subscribe(group => {
            this.groupName = group.groupName;
        });

        // lấy danh sách account riêng
        this.service.getAccountsByGroup(this.groupId).subscribe(accounts => {
            this.dataSource.data = accounts;
        });
    }

    addAccount(): void {
        const dialogRef = this.dialog.open(GroupAccountEditDialogComponent, {
            width: '600px',
            data: { groupId: this.groupId, isEditMode: false }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result?.status === 'saved') {

                this.loadData();
            }
        });
    }

    deleteAccount(username: string) {
        const popup = this.layoutUtilsService.deleteElement(
            'Xác nhận xóa',
            `Bạn có chắc chắn muốn xóa tài khoản "${username}" khỏi nhóm không?`,
            'Đang xóa...',
            'Xóa'
        );

        popup.afterClosed().subscribe(res => {
            if (res) {
                this.service.removeAccountFromGroup(this.groupId, username).subscribe({
                    next: () => {
                        this.layoutUtilsService.showActionNotification(
                            'Xóa tài khoản thành công',
                            MessageType.Delete,
                            3000,
                            true,
                            false
                        );
                        this.loadData();
                    },
                    error: (err) => {
                        this.layoutUtilsService.showError(
                            err?.error?.message || 'Có lỗi xảy ra khi xóa tài khoản.'
                        );
                    }
                });
            }
        });
    }

    back() {
        history.back();
    }
}