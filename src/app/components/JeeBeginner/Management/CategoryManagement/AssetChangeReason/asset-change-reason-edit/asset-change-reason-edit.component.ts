import { Component, Inject, OnInit, OnDestroy, Output, EventEmitter, ChangeDetectionStrategy, ChangeDetectorRef, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BehaviorSubject, Subscription, Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { AssetChangeReasonService } from '../Service/asset-change-reason.service';
import { AssetChangeReasonDTO } from '../Model/asset-change-reason.model';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-asset-change-reason-edit-dialog',
    templateUrl: './asset-change-reason-edit.component.html',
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
    providers: [AssetChangeReasonService]
})
export class AssetChangeReasonEditDialogComponent implements OnInit, OnDestroy {
    @Output() reloadList = new EventEmitter<void>();
    item: AssetChangeReasonDTO | null = null;
    formGroup!: FormGroup;
    isEditMode = false;
    isLoadingSubmit$ = new BehaviorSubject<boolean>(false);
    isFullscreen = false;
    private subscriptions: Subscription[] = [];

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialogRef: MatDialogRef<AssetChangeReasonEditDialogComponent, { status: number }>,
        private fb: FormBuilder,
        public service: AssetChangeReasonService,
        private cdr: ChangeDetectorRef,
        private layoutUtilsService: LayoutUtilsService
    ) { }

    ngOnInit(): void {
        this.item = this.data?.item || null;
        this.isEditMode = !!this.item;
        this.loadForm();
        if (this.isEditMode && this.item?.idRow) {
            this.loadInitData(this.item.idRow);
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
            loaiTangGiam: [
                this.item?.loaiTangGiam || '',
                [
                    Validators.required,
                    Validators.pattern(/^(1|2)$/)
                ]
            ],
            maTangGiam: [
                this.item?.maTangGiam || '',
                [
                    Validators.required,
                    Validators.maxLength(10),
                ]
            ],
            tenTangGiam: [
                this.item?.tenTangGiam || '',
                [
                    Validators.required,
                    Validators.maxLength(100),
                    Validators.pattern(/^[a-zA-ZÀ-ỹ0-9\s]+$/)
                ]
            ],
            trangThai: [this.item?.trangThai || false]
        });
    }

    setValueToForm(model: AssetChangeReasonDTO): void {
        this.formGroup.patchValue({
            loaiTangGiam: model.loaiTangGiam,
            maTangGiam: model.maTangGiam,
            tenTangGiam: model.tenTangGiam,
            trangThai: model.trangThai
        });
    }

    getTitle(): string {
        return this.isEditMode
            ? `SỬA LÝ DO TĂNG GIẢM TÀI SẢN`
            : 'THÊM MỚI LÝ DO TĂNG GIẢM TÀI SẢN';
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
            request$ = this.service.update(this.item.idRow, model);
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

    cancel(): void {
        this.dialogRef.close();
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
                    this.reloadList.emit();   // ✅ Phát sự kiện ra ngoài
                    this.formGroup.reset({
                        loaiTangGiam: '',
                        maTangGiam: '',
                        tenTangGiam: '',
                        trangThai: false
                    });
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
