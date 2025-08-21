import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { GroupService } from '../Service/group.service';
import { GroupDTO, GroupModel } from '../Model/group.model';

@Component({
    selector: 'app-group-edit-dialog',
    templateUrl: './group-edit-dialog.component.html',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatInputModule,
        MatIconModule,
        MatCheckboxModule
    ]
})
export class GroupEditDialogComponent implements OnInit {
    form: FormGroup;
    isEditMode: boolean;
    item: GroupDTO | null;
    isLoadingSubmit$ = new BehaviorSubject<boolean>(false);

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<GroupEditDialogComponent>,
        private layoutUtilsService: LayoutUtilsService,
        private groupService: GroupService,
        @Inject(MAT_DIALOG_DATA) public data: { item?: GroupDTO; isEditMode: boolean } | null
    ) {
        this.isEditMode = data?.isEditMode ?? false;
        this.item = data?.item ?? null;

        this.form = this.fb.group({
            groupname: ['', Validators.required],
            isAdmin: [false],
        });
    }

    ngOnInit(): void {
        if (this.isEditMode && this.item) {
            this.form.patchValue({
                idgroup: this.item.id_group,
                groupname: this.item.groupName,
                isAdmin: this.item.isAdmin,
                accountcount: this.item.accountCount,
                permitcount: this.item.permitCount
            });
        }
    }

    cancel(): void {
        this.dialogRef.close();
    }

    resetForm(): void {
        if (this.isEditMode && this.item) {
            this.form.patchValue({
                idgroup: this.item.id_group,
                groupname: this.item.groupName,
                isAdmin: this.item.isAdmin,
                accountcount: this.item.accountCount,
                permitcount: this.item.permitCount
            });
        } else {
            this.form.reset({ isAdmin: false, accountcount: 0, permitcount: 0 });
        }
    }

    onSave(): void {
        if (!this.form.valid) {
            this.form.markAllAsTouched();
            return;
        }

        const model: GroupModel = this.form.value;
        this.isLoadingSubmit$.next(true);

        let request$: Observable<any>;
        if (this.isEditMode && this.item) {
            request$ = this.groupService.update(this.item.id_group, model);
        } else {
            request$ = this.groupService.create(model);
        }

        request$
            .pipe(finalize(() => this.isLoadingSubmit$.next(false)))
            .subscribe({
                next: () => {
                    this.layoutUtilsService.showActionNotification(
                        this.isEditMode ? 'Cập nhật nhóm thành công' : 'Thêm nhóm thành công',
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
