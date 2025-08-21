import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    Inject,
    OnDestroy,
    OnInit,
    ViewEncapsulation
} from '@angular/core';
import {
    MatDialogRef,
    MAT_DIALOG_DATA
} from '@angular/material/dialog';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { BehaviorSubject, Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIcon } from '@angular/material/icon';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { UnitService } from '../Service/unit.service';
import { DonViTinhDTO, DonViTinhModel } from '../Model/unit.model';

@Component({
    selector: 'app-unit-edit-dialog',
    templateUrl: './unit-edit-dialog.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    standalone: true,
    imports: [
        CommonModule, MatIcon,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        ReactiveFormsModule
    ],
    providers: [UnitService]
})
export class UnitEditDialogComponent implements OnInit, OnDestroy {
    item: DonViTinhDTO | null = null;
    isLoading = false;
    formGroup!: FormGroup;
    isLoadingSubmit$ = new BehaviorSubject<boolean>(false);
    private subscriptions: Subscription[] = [];
    private isEditMode = false;

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialogRef: MatDialogRef<UnitEditDialogComponent>,
        private fb: FormBuilder,
        public unitService: UnitService,
        private changeDetect: ChangeDetectorRef,
        private layoutUtilsService: LayoutUtilsService
    ) { }

    ngOnInit(): void {
  this.item = this.data?.item || null;
  this.isEditMode = !!(this.item && this.item.idDVT && this.item.idDVT !== 0);
  this.loadForm();

  const subLoading = this.unitService.isLoading$.subscribe(res => {
    this.isLoading = res;
    this.changeDetect.markForCheck();
  });
  this.subscriptions.push(subLoading);

  // ✅ Nếu có sẵn dữ liệu thì patch luôn
  if (this.isEditMode && this.item) {
    this.setValueToForm(this.item);
  }
}

    ngOnDestroy(): void {
        this.subscriptions.forEach(sb => sb.unsubscribe());
    }

    loadInitData(id: number) {
        const sbGet = this.unitService.getById(id).subscribe((res: DonViTinhDTO) => {
            this.item = res;
            this.setValueToForm(res);
        });
        this.subscriptions.push(sbGet);
    }

    loadForm() {
  this.formGroup = this.fb.group({
    tenDVT: [this.item?.tenDVT || '', [Validators.required, Validators.maxLength(50)]]
  });
}

    setValueToForm(model: DonViTinhDTO) {
        this.formGroup.patchValue({
            tenDVT: model.tenDVT
        });
    }

    getTitle(): string {
        return this.isEditMode
            ? `Sửa đơn vị tính ${this.item?.tenDVT || ''}`
            : 'Thêm đơn vị tính';
    }

    prepareCreateData(): DonViTinhModel {
        return { tenDVT: this.formGroup.value.tenDVT };
    }

    prepareUpdateData(): DonViTinhDTO {
        return {
            idDVT: this.item?.idDVT || 0,
            tenDVT: this.formGroup.value.tenDVT,
            isDel: this.item?.isDel || false,
            selected: this.item?.selected
        };
    }

    onSave() {
        if (!this.formGroup.valid) {
            this.validateAllFormFields(this.formGroup);
            return;
        }
        if (this.isEditMode) {
            const model = this.prepareUpdateData();
            this.update(model);
        } else {
            const model = this.prepareCreateData();
            this.create(model);
        }
    }

    create(item: DonViTinhModel) {
        this.isLoadingSubmit$.next(true);
        this.unitService.create(item).pipe(
            finalize(() => this.isLoadingSubmit$.next(false))
        ).subscribe({
            next: res => {
                this.layoutUtilsService.showActionNotification(
                    'Thêm đơn vị tính thành công',
                    MessageType.Create,
                    3000
                );
                this.dialogRef.close({ status: 1, data: res });
            },
            error: err => {
                this.layoutUtilsService.showActionNotification(
                    err?.error?.message || 'Lỗi thêm đơn vị tính',
                    MessageType.Read,
                    3000,
                    true
                );
            }
        });
    }

    update(item: DonViTinhDTO) {
        this.isLoadingSubmit$.next(true);
        this.unitService.update(item.idDVT, item).pipe(
            finalize(() => this.isLoadingSubmit$.next(false))
        ).subscribe({
            next: res => {
                this.layoutUtilsService.showActionNotification(
                    'Cập nhật đơn vị tính thành công',
                    MessageType.Update,
                    3000
                );
                this.dialogRef.close({ status: 1, data: res });
            },
            error: err => {
                this.layoutUtilsService.showActionNotification(
                    err?.error?.message || 'Lỗi cập nhật đơn vị tính',
                    MessageType.Read,
                    3000,
                    true
                );
            }
        });
    }

    resetForm() {
        this.formGroup.reset();
        if (this.isEditMode && this.item) {
            this.setValueToForm(this.item);
        }
    }

    cancel() {
        this.dialogRef.close();
    }

    validateAllFormFields(formGroup: FormGroup) {
        Object.keys(formGroup.controls).forEach(field => {
            const control = formGroup.get(field);
            if (control instanceof FormControl) {
                control.markAsTouched({ onlySelf: true });
            } else if (control instanceof FormGroup) {
                this.validateAllFormFields(control);
            }
        });
    }
}
