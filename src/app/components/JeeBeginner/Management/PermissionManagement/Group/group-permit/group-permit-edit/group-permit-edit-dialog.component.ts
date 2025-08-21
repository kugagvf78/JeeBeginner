import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { GroupService } from '../../Service/group.service';
import { LayoutUtilsService, MessageType } from '../../../../../_core/utils/layout-utils.service';
import { GroupPermit } from '../../Model/group.model';
import { PermissionDTO } from '../../../Permission/Model/permission.model';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'app-group-permit-edit-dialog',
    templateUrl: './group-permit-edit-dialog.component.html',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatSelectModule,
        MatIconModule,
        MatCheckboxModule
    ]
})
export class GroupPermitEditDialogComponent implements OnInit {
    form: FormGroup;
    isEditMode: boolean;
    item: GroupPermit | null;
    groupId: number;
    permits: PermissionDTO[] = [];
    existingPermissions: GroupPermit[] = [];

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<GroupPermitEditDialogComponent>,
        private groupService: GroupService,
        private layoutUtilsService: LayoutUtilsService,
        @Inject(MAT_DIALOG_DATA) public data: { groupId: number; item?: GroupPermit; isEditMode: boolean }
    ) {
        this.isEditMode = data.isEditMode;
        this.item = data.item ?? null;
        this.groupId = data.groupId;

        this.form = this.fb.group({
            permitId: ['', Validators.required],
            edit: [false]
        });
    }

    ngOnInit(): void {
        // Dùng forkJoin để tải đồng thời danh sách quyền và quyền hiện có
        forkJoin([
            this.groupService.getAllPermits(),
            this.groupService.getPermitsByGroup(this.groupId)
        ]).subscribe({
            next: ([permitsResponse, groupPermits]) => {
                // Xử lý danh sách quyền
                if (permitsResponse && Array.isArray(permitsResponse.data)) {
                    this.permits = permitsResponse.data.map(permit => ({
                        id_permit: permit.id_permit,
                        tenquyen: permit.tenquyen || ''
                    }));
                } else {
                    this.permits = [];
                    this.layoutUtilsService.showError('Dữ liệu quyền trả về không đúng định dạng.');
                }

                // Xử lý quyền hiện có của nhóm
                this.existingPermissions = groupPermits || [];

                // Điền dữ liệu vào form nếu ở chế độ chỉnh sửa
                if (this.isEditMode && this.item) {
                    this.form.patchValue({
                        permitId: this.item.id_Permit,
                        edit: this.item.edit !== null ? this.item.edit : false // Xử lý null
                    });
                    this.form.get('permitId')?.disable(); // Vô hiệu hóa permitId sau khi patch
                }
            },
            error: (error) => {
                this.layoutUtilsService.showError('Lỗi khi tải dữ liệu: ' + (error.message || 'Có lỗi xảy ra'));
            }
        });
    }

    cancel(): void {
        this.dialogRef.close();
    }

    onSave(): void {
        if (!this.form.valid) {
            this.form.markAllAsTouched();
            this.layoutUtilsService.showError('Vui lòng chọn quyền.');
            return;
        }

        const { permitId, edit } = this.form.value;

        if (!this.isEditMode) {
            const exists = this.existingPermissions.some(p =>
                p.id_Group === this.groupId && p.id_Permit === permitId
            );
            if (exists) {
                this.layoutUtilsService.showError('Quyền này đã có trong nhóm.');
                return;
            }
        }

        const request$ = this.isEditMode && this.item
            ? this.groupService.updatePermitInGroup(this.groupId, this.item.id_Permit, edit)
            : this.groupService.addPermitToGroup(this.groupId, permitId, edit);

        request$.subscribe({
            next: () => {
                this.layoutUtilsService.showActionNotification(
                    this.isEditMode ? 'Cập nhật quyền thành công' : 'Thêm quyền thành công',
                    this.isEditMode ? MessageType.Update : MessageType.Create,
                    3000
                );
                this.dialogRef.close({
                    id_Group: this.groupId,
                    id_Permit: this.isEditMode ? this.item!.id_Permit : permitId,
                    edit,
                    status: 'saved'
                });
            },
            error: (error) => {
                this.layoutUtilsService.showError('Thêm quyền thất bại: ' + (error.message || 'Có lỗi xảy ra'));
            }
        });
    }
}