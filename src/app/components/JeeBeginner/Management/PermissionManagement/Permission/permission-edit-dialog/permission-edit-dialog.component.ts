import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { PermissionService } from '../Service/permission.service';
import { PermissionDTO, PermissionModel } from '../Model/permission.model';
import { MatIconModule } from '@angular/material/icon';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { Observable } from 'rxjs';

@Component({
    selector: 'app-permission-edit-dialog',
    templateUrl: './permission-edit-dialog.component.html',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatInputModule,
        MatIconModule
    ]
})
export class PermissionEditDialogComponent implements OnInit {
    form: FormGroup;
    isEditMode: boolean;
    item: PermissionDTO | null;
    isLoadingSubmit$ = new BehaviorSubject<boolean>(false);

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<PermissionEditDialogComponent>,
        private layoutUtilsService: LayoutUtilsService,
        private permissionService: PermissionService,
        @Inject(MAT_DIALOG_DATA) public data: { item?: PermissionDTO; isEditMode: boolean } | null
    ) {
        this.isEditMode = data?.isEditMode ?? false;
        this.item = data?.item ?? null;

        this.form = this.fb.group({
            id_permit: ['', Validators.required],
            tenquyen: ['', Validators.required],
            description: ['', Validators.required]
        });
    }

    ngOnInit(): void {
        if (this.isEditMode && this.item) {
            this.form.patchValue({
                id_permit: this.item.id_permit,
                tenquyen: this.item.tenquyen,
                description: this.item.description
            });
        }
    }

    cancel(): void {
        this.dialogRef.close();
    }

    resetForm(): void {
        if (this.isEditMode && this.item) {
            this.form.patchValue({
                id_permit: this.item.id_permit,
                tenquyen: this.item.tenquyen,
                description: this.item.description
            });
        } else {
            this.form.reset();
        }
    }

    onSave(): void {
        if (!this.form.valid) {
            this.form.markAllAsTouched(); // Đánh dấu tất cả các field là "đã động vào" để hiển thị lỗi
            return;
        }

        const model: PermissionModel = this.form.value;
        this.isLoadingSubmit$.next(true);

        let request$: Observable<any>;

        if (this.isEditMode && this.item) {
            request$ = this.permissionService.update(this.item.id_permit, model);
        } else {
            request$ = this.permissionService.create(model);
        }

        request$
            .pipe(finalize(() => this.isLoadingSubmit$.next(false)))
            .subscribe({
                next: () => {
                    this.layoutUtilsService.showActionNotification(
                        this.isEditMode ? 'Cập nhật thành công' : 'Thêm thành công',
                        this.isEditMode ? MessageType.Update : MessageType.Create,
                        3000
                    );
                    this.dialogRef.close({ status: 'saved' });
                },
                error: (err: any) => {
                    this.layoutUtilsService.showActionNotification(
                        err?.error?.message || 'Có lỗi xảy ra',
                        MessageType.Read,
                        3000,
                        true
                    );
                }
            });
    }
}