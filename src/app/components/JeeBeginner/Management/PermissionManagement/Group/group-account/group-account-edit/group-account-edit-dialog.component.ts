import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatIconModule } from '@angular/material/icon';
import { GroupService } from '../../Service/group.service';
import { LayoutUtilsService, MessageType } from '../../../../../_core/utils/layout-utils.service';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
    selector: 'app-group-account-edit-dialog',
    templateUrl: './group-account-edit-dialog.component.html',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatSelectModule,
        MatSlideToggleModule,
        MatIconModule,
        MatCheckboxModule
    ]
})
export class GroupAccountEditDialogComponent implements OnInit {
    form: FormGroup;

    accounts: any[] = [];
    existingPermissions: any[] = []; // Nếu dùng để kiểm tra trùng, set ngoài dialog

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<GroupAccountEditDialogComponent>,
        private groupService: GroupService,
        private layoutUtilsService: LayoutUtilsService,
        @Inject(MAT_DIALOG_DATA) public data: { groupId: number }
    ) {
        this.form = this.fb.group({
            accountId: ['', Validators.required],
            edit: [false]
        });
    }

    ngOnInit(): void {
        this.loadAllAccounts();
    }

    loadAllAccounts() {
        this.groupService.getAllAccounts().subscribe(response => {
            if (response && Array.isArray(response.data)) {
                this.accounts = response.data;
            } else {
                this.accounts = [];
                console.warn('Dữ liệu tài khoản trả về không đúng định dạng:', response);
            }
        });
    }

    cancel(): void {
        this.dialogRef.close();
    }

    onSave(): void {
        if (!this.form.valid) {
            this.form.markAllAsTouched();
            this.layoutUtilsService.showError('Vui lòng điền đầy đủ thông tin.');
            return;
        }

        const id_group = this.data.groupId;
        const { accountId, edit } = this.form.value;

        const exists = this.existingPermissions?.some(p =>
            p.id_group === id_group && p.accountId === accountId
        );

        if (exists) {
            this.layoutUtilsService.showError('Tài khoản này đã có trong nhóm.');
            return;
        }

        // Gọi service để thêm tài khoản vào nhóm
        this.groupService.addAccountToGroup(id_group, accountId).subscribe({
            next: () => {
                this.layoutUtilsService.showActionNotification(
                    'Thêm tài khoản thành công',
                    MessageType.Create,
                    3000
                );
                this.dialogRef.close({
                    id_group,
                    accountId,
                    edit,
                    status: 'saved'
                });
            },
            error: (error) => {
                this.layoutUtilsService.showError('Thêm tài khoản thất bại: ' + error.message);
            }
        });
    }
}
