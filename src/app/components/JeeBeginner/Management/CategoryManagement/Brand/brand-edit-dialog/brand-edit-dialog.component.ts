import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    Inject,
    OnDestroy,
    OnInit,
    ViewEncapsulation
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BehaviorSubject, Subscription, Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { BrandService } from '../Service/brand.service';
import { NhanHieuDTO, NhanHieuModel } from '../Model/brand.model';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'app-brand-edit-dialog',
    templateUrl: './brand-edit-dialog.component.html',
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
        MatIconModule
    ],
    providers: [BrandService]
})
export class BrandEditDialogComponent implements OnInit, OnDestroy {
    @Output() reloadList = new EventEmitter<void>();
    item: NhanHieuDTO | null = null;
    formGroup!: FormGroup;
    isEditMode = false;
    isLoadingSubmit$ = new BehaviorSubject<boolean>(false);
    private subscriptions: Subscription[] = [];
    isViewOnly = false;

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialogRef: MatDialogRef<BrandEditDialogComponent, { status: number }>,
        private fb: FormBuilder,
        public brandService: BrandService,
        private changeDetect: ChangeDetectorRef,
        private layoutUtilsService: LayoutUtilsService
    ) { }

    ngOnInit(): void {
        this.item = this.data?.item || null;
        this.isViewOnly = this.data?.isViewOnly || false;  // <== Thêm dòng này
        this.isEditMode = !!this.item && !this.isViewOnly;
        this.loadForm();
        if (this.isEditMode && this.item?.idNhanHieu) {
            this.loadInitData(this.item.idNhanHieu);
        }
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach(s => s.unsubscribe());
    }

    loadInitData(id: number): void {
        const sb = this.brandService.getById(id).subscribe((res: any) => {
            this.item = res.data;
            if (this.item) {
                this.setValueToForm(this.item);
            }
        });
        this.subscriptions.push(sb);
    }

    loadForm(): void {
  this.formGroup = this.fb.group({
    tenNhanHieu: [
      this.item?.tenNhanHieu || '',
      [
        Validators.required,
        Validators.maxLength(100),
        Validators.pattern(/^[a-zA-ZÀ-ỹ0-9\s]+$/)
      ]
    ]
  });

  if (this.isViewOnly) {
    this.formGroup.disable();
  }
}

    setValueToForm(model: NhanHieuDTO): void {
        this.formGroup.patchValue({
            tenNhanHieu: model.tenNhanHieu
        });
    }

    getTitle(): string {
        return this.isEditMode
            ? `SỬA NHÃN HIỆU: ${this.item?.tenNhanHieu || ''}`
            : 'THÊM MỚI NHÃN HIỆU';
    }

    onSaveAndClose(): void {
        if (!this.formGroup.valid) {
            this.validateAllFormFields(this.formGroup);
            return;
        }

        const model: NhanHieuModel = {
            tenNhanHieu: this.formGroup.value.tenNhanHieu
        };

        this.isLoadingSubmit$.next(true);

        let request$: Observable<any>;
        if (this.isEditMode && this.item) {
            request$ = this.brandService.update(this.item.idNhanHieu, model);
        } else {
            request$ = this.brandService.create(model);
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
                    this.layoutUtilsService.showError(
                        err?.error?.message || 'Có lỗi xảy ra',
                    );
                }
            });
    }

    onSaveAndContinue(): void {
        if (!this.formGroup.valid) {
            this.validateAllFormFields(this.formGroup);
            return;
        }

        const model: NhanHieuModel = {
            tenNhanHieu: this.formGroup.value.tenNhanHieu
        };

        this.isLoadingSubmit$.next(true);
        this.brandService.create(model).pipe(finalize(() => this.isLoadingSubmit$.next(false)))
            .subscribe({
                next: () => {
                    this.layoutUtilsService.showActionNotification(
                        'Thêm thành công, tiếp tục thêm mới',
                        MessageType.Create,
                        3000
                    );
                    this.reloadList.emit();
                    this.formGroup.reset();
                    this.formGroup.markAsPristine();
                    this.formGroup.markAsUntouched();
                },
                error: (err: any) => {
                    this.layoutUtilsService.showError(
                        err?.error?.message || 'Có lỗi xảy ra',
                    );
                }
            });
    }

    cancel(): void {
        this.dialogRef.close();
    }

    resetForm(): void {
        this.formGroup.reset();
        if (this.item) this.setValueToForm(this.item);
    }

    validateAllFormFields(formGroup: FormGroup): void {
        Object.keys(formGroup.controls).forEach(field => {
            const control = formGroup.get(field);
            if (control instanceof FormControl) {
                control.markAsTouched({ onlySelf: true });
            }
        });
    }
}
