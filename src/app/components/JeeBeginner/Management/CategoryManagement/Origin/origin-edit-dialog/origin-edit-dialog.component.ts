import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  ViewEncapsulation,
  Output,
  EventEmitter
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BehaviorSubject, Subscription, Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { OriginService } from '../Service/origin.service';
import { XuatXuDTO, XuatXuModel } from '../Model/origin.model';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-origin-edit-dialog',
  templateUrl: './origin-edit-dialog.component.html',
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
  providers: [OriginService]
})
export class OriginEditDialogComponent implements OnInit, OnDestroy {
  @Output() reloadList = new EventEmitter<void>();
  item: XuatXuDTO | null = null;
  formGroup!: FormGroup;
  isEditMode = false;
  isLoadingSubmit$ = new BehaviorSubject<boolean>(false);
  private subscriptions: Subscription[] = [];
  isViewOnly = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<OriginEditDialogComponent, { status: number }>,
    private fb: FormBuilder,
    public originService: OriginService,
    private changeDetect: ChangeDetectorRef,
    private layoutUtilsService: LayoutUtilsService
  ) { }

  ngOnInit(): void {
    this.item = this.data?.item || null;
    this.isViewOnly = this.data?.isViewOnly || false;
    this.isEditMode = !!this.item && !this.isViewOnly;
    this.loadForm();
    if (this.isEditMode && this.item?.idXuatXu) {
      this.loadInitData(this.item.idXuatXu);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  loadInitData(id: number): void {
    const sb = this.originService.getById(id).subscribe((res: any) => {
      this.item = res.data;
      if (this.item) {
        this.setValueToForm(this.item);
      }
    });
    this.subscriptions.push(sb);
  }

  loadForm(): void {
    this.formGroup = this.fb.group({
      tenXuatXu: [this.item?.tenXuatXu || '', [Validators.required, Validators.maxLength(100)]]
    });

    if (this.isViewOnly) {
      this.formGroup.disable();
    }
  }

  setValueToForm(model: XuatXuDTO): void {
    this.formGroup.patchValue({
      tenXuatXu: model.tenXuatXu
    });
  }

  getTitle(): string {
    return this.isEditMode
      ? `SỬA XUẤT XỨ: ${this.item?.tenXuatXu || ''}`
      : 'THÊM MỚI XUẤT XỨ';
  }

  onSaveAndClose(): void {
    if (!this.formGroup.valid) {
      this.validateAllFormFields(this.formGroup);
      return;
    }

    const model: XuatXuModel = {
      tenXuatXu: this.formGroup.value.tenXuatXu
    };

    this.isLoadingSubmit$.next(true);

    let request$: Observable<any>;
    if (this.isEditMode && this.item) {
      request$ = this.originService.update(this.item.idXuatXu, model);
    } else {
      request$ = this.originService.create(model);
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

    const model: XuatXuModel = {
      tenXuatXu: this.formGroup.value.tenXuatXu
    };

    this.isLoadingSubmit$.next(true);
    this.originService.create(model).pipe(finalize(() => this.isLoadingSubmit$.next(false)))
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
