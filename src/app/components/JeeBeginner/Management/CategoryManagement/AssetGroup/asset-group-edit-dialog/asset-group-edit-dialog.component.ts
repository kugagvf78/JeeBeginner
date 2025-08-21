import { Component, Inject, OnInit, OnDestroy, Output, EventEmitter, ChangeDetectionStrategy, ChangeDetectorRef, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BehaviorSubject, Subscription, Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { AssetGroupService } from '../Service/asset-group.service';
import { AssetGroupDTO } from '../Model/asset-group.model';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-asset-group-edit-dialog',
    templateUrl: './asset-group-edit-dialog.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    standalone: true,
    imports: [
        CommonModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        ReactiveFormsModule,
        MatCheckboxModule,
        MatIconModule
    ],
    providers: [AssetGroupService]
})
export class AssetGroupEditDialogComponent implements OnInit, OnDestroy {
    @Output() reloadList = new EventEmitter<void>();
    item: AssetGroupDTO | null = null;
    formGroup!: FormGroup;
    isEditMode = false;
    isLoadingSubmit$ = new BehaviorSubject<boolean>(false);
    isFullscreen = false;
    private subscriptions: Subscription[] = [];

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialogRef: MatDialogRef<AssetGroupEditDialogComponent, { status: number }>,
        private fb: FormBuilder,
        public service: AssetGroupService,
        private cdr: ChangeDetectorRef,
        private layoutUtilsService: LayoutUtilsService
    ) { }

    ngOnInit(): void {
        this.item = this.data?.item || null;
        this.isEditMode = !!this.item;
        this.loadForm();
        if (this.isEditMode && this.item?.idPNTS) {
            this.loadInitData(this.item.idPNTS);
        }
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach(s => s.unsubscribe());
    }

    loadInitData(id: number): void {
        const sb = this.service.getById(id).subscribe((res: any) => {
            this.item = res.data;
            if (this.item) this.setValueToForm(this.item);
        });
        this.subscriptions.push(sb);
    }

    loadForm(): void {
  this.formGroup = this.fb.group({
    maNhom: [
      this.item?.maNhom || '',
      [
        Validators.required,
        Validators.maxLength(10),
        Validators.pattern(/^[a-zA-ZÀ-ỹ0-9\s]+$/)   
      ]
    ],
    tenNhom: [
      this.item?.tenNhom || '',
      [
        Validators.required,
        Validators.maxLength(500),
        Validators.pattern(/^[a-zA-ZÀ-ỹ0-9\s]+$/) 
      ]
    ],
    trangThai: [this.item?.trangThai || false]
  });
}

    setValueToForm(model: AssetGroupDTO): void {
        this.formGroup.patchValue({
            maNhom: model.maNhom,
            tenNhom: model.tenNhom,
            trangThai: model.trangThai
        });
    }

    getTitle(): string {
        return this.isEditMode
            ? `SỬA NHÓM TÀI SẢN: ${this.item?.tenNhom || ''}`
            : 'THÊM MỚI NHÓM TÀI SẢN';
    }

    onSave(): void {
        if (!this.formGroup.valid) {
            this.validateAllFormFields(this.formGroup);
            return;
        }

        const model = this.formGroup.value;
        this.isLoadingSubmit$.next(true);

        let request$: Observable<any>;
        if (this.isEditMode && this.item) {
            request$ = this.service.update(this.item.idPNTS, model);
        } else {
            request$ = this.service.create(model);
        }

        request$.pipe(finalize(() => this.isLoadingSubmit$.next(false)))
            .subscribe({
                next: () => {
                    this.layoutUtilsService.showActionNotification(
                        this.isEditMode ? 'Cập nhật thành công' : 'Thêm thành công',
                        this.isEditMode ? MessageType.Update : MessageType.Create,
                        3000
                    );
                    this.dialogRef.close({ status: 1 });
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

    onSaveAndContinue(): void {
        if (!this.formGroup.valid) {
            this.validateAllFormFields(this.formGroup);
            return;
        }

        const model = this.formGroup.value;
        this.isLoadingSubmit$.next(true);

        this.service.create(model)
            .pipe(finalize(() => this.isLoadingSubmit$.next(false)))
            .subscribe({
                next: () => {
                    this.layoutUtilsService.showActionNotification(
                        'Thêm thành công, tiếp tục thêm mới',
                        MessageType.Create,
                        3000
                    );
                    this.service.getAll();
                    this.formGroup.reset();
                    this.formGroup.markAsPristine();
                    this.formGroup.markAsUntouched();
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

    cancel(): void {
        this.dialogRef.close();
    }

    validateAllFormFields(formGroup: FormGroup): void {
        Object.keys(formGroup.controls).forEach(field => {
            const control = formGroup.get(field);
            if (control instanceof FormControl) control.markAsTouched({ onlySelf: true });
        });
    }

    toggleFullscreen(): void {
        this.isFullscreen = !this.isFullscreen;

        if (this.isFullscreen) {
            this.dialogRef.addPanelClass('fullscreen-mdc-dialog');
        } else {
            this.dialogRef.removePanelClass('fullscreen-mdc-dialog');
        }
    }
}
