import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { ItemTypeService } from '../Services/item-type.service';
import { LoaiMatHangModel, LoaiMatHangDTO } from '../Model/item-type.model';
import { finalize } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { MatIconModule } from '@angular/material/icon';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatOptionModule } from '@angular/material/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { ChangeDetectorRef } from '@angular/core';


@Component({
    selector: 'app-item-type-edit-page',
    templateUrl: './item-type-edit-page.component.html',
    imports: [MatIconModule, AsyncPipe, FormsModule, ReactiveFormsModule, ReactiveFormsModule, CommonModule,
        RouterModule, MatTableModule, MatButtonModule, MatInputModule, MatFormFieldModule, MatOptionModule,
        MatDialogModule, MatSelectModule
    ]
})
export class ItemTypeEditPageComponent implements OnInit {
    formGroup!: FormGroup;
    isEditMode = false;
    item: LoaiMatHangModel & { rowGuid?: string } = { tenLMH: '', idKho: 0 };
    parentTypes: LoaiMatHangDTO[] = [];
    selectedFile?: File;
    imagePreview: string | ArrayBuffer | null = null;
    isLoadingSubmit$ = new BehaviorSubject<boolean>(false);

    constructor(
        private cdr: ChangeDetectorRef,
        private route: ActivatedRoute,
        private router: Router,
        private fb: FormBuilder,
        private service: ItemTypeService,
        private layoutUtilsService: LayoutUtilsService
    ) { }

    ngOnInit(): void {
        const guid = this.route.snapshot.paramMap.get('guid');

        this.loadForm();
        if (guid && guid !== 'new') {
            this.isEditMode = true;
            this.service.getByGuid(guid).subscribe(item => {
                if (item) {
                    this.item = { ...item, rowGuid: guid };
                    this.formGroup.patchValue(item);
                    this.imagePreview = item.hinhAnh || null;
                    this.cdr.detectChanges();
                }
            });
        }
        this.loadParentTypes();
    }

    loadForm() {
        this.formGroup = this.fb.group({
            tenLMH: [
                this.item.tenLMH ?? '',
                [Validators.required, Validators.maxLength(50)]
            ],
            idLMHParent: [this.item.idLMHParent ?? null],
            mota: [this.item.mota ?? ''],
            doUuTien: [
                this.item.doUuTien ?? null,
                [Validators.required, Validators.min(0)]
            ],
            hinhAnh: [
                this.item.hinhAnh ?? '',
                [Validators.maxLength(200)]
            ]
        });
    }

    loadParentTypes() {
        this.service.fetchAll().subscribe(res => this.parentTypes = res);
    }

    prepareData(): LoaiMatHangModel {
        return { ...this.formGroup.value, hinhAnh: this.item.hinhAnh };
    }

    onFileSelected(event: Event, fileInput: HTMLInputElement) {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files[0]) {
            this.selectedFile = input.files[0];
            const reader = new FileReader();
            reader.onload = () => {
                this.imagePreview = reader.result;
                this.cdr.detectChanges();
            };
            reader.readAsDataURL(this.selectedFile);
        }
        fileInput.value = '';
    }

    uploadImage(): Promise<string> {
        return new Promise((resolve, reject) => {
            if (!this.selectedFile) return resolve(this.item.hinhAnh || '');
            const formData = new FormData();
            formData.append('file', this.selectedFile);
            this.service.uploadImage(formData).subscribe({
                next: (res: any) => resolve(res.path),
                error: () => reject()
            });
        });
    }

    async onSave() {
        if (!this.formGroup.valid) {
            this.validateAllFormFields(this.formGroup);
            return;
        }
        this.isLoadingSubmit$.next(true);

        try {
            const imagePath = await this.uploadImage();
            this.item.hinhAnh = imagePath;
            const model = this.prepareData();

            if (this.isEditMode && this.item.rowGuid) {
                this.service.update(this.item.rowGuid, model)
                    .pipe(finalize(() => this.isLoadingSubmit$.next(false)))
                    .subscribe(() => {
                        this.layoutUtilsService.showActionNotification(
                            'Cập nhật thành công',
                            MessageType.Update,
                            3000
                        );
                        this.router.navigate(['/category/item-type-list']);
                    });
            } else {
                this.service.create(model)
                    .pipe(finalize(() => this.isLoadingSubmit$.next(false)))
                    .subscribe(() => {
                        this.layoutUtilsService.showActionNotification(
                            'Thêm mới thành công',
                            MessageType.Create,
                            3000
                        );
                        this.router.navigate(['/category/item-type-list']);
                    });
            }
        } catch {
            this.isLoadingSubmit$.next(false);
            this.layoutUtilsService.showActionNotification(
                'Upload ảnh thất bại',
                MessageType.Read,
                3000
            );
        }
    }

    resetForm() {
        this.formGroup.reset({
            tenLMH: '',
            idLMHParent: null,
            mota: '',
            doUuTien: null,
            hinhAnh: ''
        });
        this.selectedFile = undefined;
        this.imagePreview = null;
    }

    validateAllFormFields(formGroup: FormGroup) {
        Object.keys(formGroup.controls).forEach(field => {
            const control = formGroup.get(field);
            if (control instanceof FormControl) control.markAsTouched({ onlySelf: true });
            else if (control instanceof FormGroup) this.validateAllFormFields(control);
        });
    }

    cancel() {
        this.router.navigate(['/category/item-type-list']);
    }
}
