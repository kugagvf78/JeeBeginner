import { Component, Inject, OnInit, OnDestroy, Output, EventEmitter, ChangeDetectionStrategy, ChangeDetectorRef, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BehaviorSubject, Subscription, Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { InsurancePartnerService } from '../Service/insurance-partner.service';
import { InsurancePartnerDTO, InsurancePartnerModel } from '../Model/insurance-partner.model';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-insurance-partner-edit-dialog',
    templateUrl: './insurance-partner-edit-dialog.component.html',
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
    providers: [InsurancePartnerService]
})
export class InsurancePartnerEditDialogComponent implements OnInit, OnDestroy {
    @Output() reloadList = new EventEmitter<void>();
    item: InsurancePartnerDTO | null = null;
    formGroup!: FormGroup;
    isEditMode = false;
    isLoadingSubmit$ = new BehaviorSubject<boolean>(false);
    isFullscreen = false;
    private subscriptions: Subscription[] = [];

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialogRef: MatDialogRef<InsurancePartnerEditDialogComponent, { status: number }>,
        private fb: FormBuilder,
        public service: InsurancePartnerService,
        private cdr: ChangeDetectorRef,
        private layoutUtilsService: LayoutUtilsService
    ) { }

    ngOnInit(): void {
        this.item = this.data?.item || null;
        this.isEditMode = !!this.item;
        this.loadForm();
        if (this.isEditMode && this.item?.id_DV) {
            this.loadInitData(this.item.id_DV);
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
    tenDonVi: [
      this.item?.tenDonVi || '',
      [
        Validators.required,
        Validators.maxLength(500),
        Validators.pattern(/^[a-zA-ZÀ-ỹ0-9\s]+$/) 
      ]
    ],
    diaChi: [
      this.item?.diaChi || '',
      [
        Validators.required,
        Validators.maxLength(1000),
        Validators.pattern(/^[a-zA-ZÀ-ỹ0-9\s,.-]*$/) 
      ]
    ],
    soDT: [
      this.item?.soDT || '',
      [
        Validators.required,
        Validators.pattern(/^[0-9]{10,11}$/) 
      ]
    ],
    nguoiLienHe: [
      this.item?.nguoiLienHe || '',
      [
        Validators.required,
        Validators.maxLength(500),
        Validators.pattern(/^[a-zA-ZÀ-ỹ\s]+$/) 
      ]
    ],
    ghiChu: [
      this.item?.ghiChu || '',
      Validators.maxLength(2000)
    ]
  });
}


    setValueToForm(model: InsurancePartnerDTO): void {
        this.formGroup.patchValue({
            tenDonVi: model.tenDonVi,
            diaChi: model.diaChi,
            soDT: model.soDT,
            nguoiLienHe: model.nguoiLienHe,
            ghiChu: model.ghiChu
        });
    }

    getTitle(): string {
        return this.isEditMode
            ? `SỬA ĐỐI TÁC: ${this.item?.tenDonVi || ''}`
            : 'THÊM MỚI ĐỐI TÁC';
    }

    onSave(): void {
        if (!this.formGroup.valid) {
            this.validateAllFormFields(this.formGroup);
            return;
        }

        const model: InsurancePartnerModel = this.formGroup.value;
        this.isLoadingSubmit$.next(true);

        let request$: Observable<any>;
        if (this.isEditMode && this.item) {
            request$ = this.service.update(this.item.id_DV, model);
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

    // ✅ Thêm hàm lưu và tiếp tục thêm mới
    onSaveAndContinue(): void {
        if (!this.formGroup.valid) {
            this.validateAllFormFields(this.formGroup);
            return;
        }

        const model: InsurancePartnerModel = this.formGroup.value;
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
                    this.reloadList.emit();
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
