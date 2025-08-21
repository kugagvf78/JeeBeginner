import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { BehaviorSubject } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { ItemService } from '../Service/item.service';
import { MatHangModel, MatHangDetailDTO } from '../Model/item.model';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';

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
import { MatIconModule } from '@angular/material/icon';
import { AsyncPipe } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ItemTypeService } from '../../ItemTypes/Services/item-type.service';
import { UnitService } from '../../Unit/Service/unit.service';

@Component({
    selector: 'app-item-edit-page',
    templateUrl: './item-edit-page.component.html',
    imports: [MatIconModule, AsyncPipe, FormsModule, ReactiveFormsModule, ReactiveFormsModule, CommonModule,
        RouterModule, MatTableModule, MatButtonModule, MatInputModule, MatFormFieldModule, MatOptionModule,
        MatDialogModule, MatSelectModule, MatCheckboxModule, MatProgressSpinnerModule
    ]
})
export class ItemEditPageComponent implements OnInit {
    formGroup!: FormGroup;
    isEditMode = false;
    item: MatHangModel = {
        maHang: '',
        tenMatHang: '',
        idLMH: null as any,
        idDVT: null as any,
        giaMua: 0,
        giaBan: 0,
        vat: 0,
        theoDoiLo: false,
        isTaiSan: false,
        soKyTinhKhauHaoToiThieu: 0,
        soKyTinhKhauHaoToiDa: 0,
        lowerLimit: 0,
        upperLimit: 0
    };
    isLoadingSubmit$ = new BehaviorSubject<boolean>(false);
    loaiMatHangList: any[] = [];
    donViTinhList: any[] = [];

    constructor(
        private cdr: ChangeDetectorRef,
        private route: ActivatedRoute,
        private router: Router,
        private fb: FormBuilder,
        private service: ItemService,
        private layoutUtilsService: LayoutUtilsService,
        private lmhService: ItemTypeService, private dvtService: UnitService
    ) { }

    ngOnInit(): void {
        this.loadForm();

        // Load danh sách loại mặt hàng
        this.lmhService.getAll();
        this.lmhService.items$.subscribe(data => {
            this.loaiMatHangList = data;
            this.cdr.detectChanges();
        });

        // Load danh sách đơn vị tính
        this.dvtService.getAll();
        this.dvtService.items$.subscribe(data => {
            this.donViTinhList = data;
            this.cdr.detectChanges();
        });

        // Load dữ liệu khi edit
        const rowGuid = this.route.snapshot.paramMap.get('guid');
        if (rowGuid && rowGuid !== 'new') {
            this.isEditMode = true;
            this.service.getByIdDetail(rowGuid).subscribe((data: MatHangDetailDTO) => {
                if (data) {
                    this.formGroup.patchValue(data);
                    this.cdr.detectChanges();
                }
            });
        }
    }

    loadForm() {
        this.formGroup = this.fb.group({
            maHang: [this.item.maHang, [
                Validators.required,
                Validators.maxLength(50),
                Validators.pattern(/^[a-zA-Z0-9_-]+$/)
            ]],
            tenMatHang: [this.item.tenMatHang, [
                Validators.required,
                Validators.maxLength(500),
                Validators.pattern(/^[a-zA-ZÀ-ỹ0-9\s]+$/)
            ]],
            idLMH: [this.item?.idLMH ?? null, Validators.required],
            idDVT: [this.item?.idDVT ?? null, Validators.required],
            giaMua: [this.item.giaMua, [Validators.required, Validators.min(0)]],
            giaBan: [this.item.giaBan, [Validators.required, Validators.min(0)]],
            vat: [this.item.vat, [Validators.min(0), Validators.max(100)]],
            lowerLimit: [this.item.lowerLimit, Validators.min(0)],
            upperLimit: [this.item.upperLimit, Validators.min(0)],
            soKyTinhKhauHaoToiThieu: [this.item.soKyTinhKhauHaoToiThieu, Validators.min(0)],
            soKyTinhKhauHaoToiDa: [this.item.soKyTinhKhauHaoToiDa, Validators.min(0)],
            theoDoiLo: [this.item.theoDoiLo ?? false],
            isTaiSan: [this.item.isTaiSan ?? false],
            mota: [this.item.mota, Validators.maxLength(2000)],
            chiTietMoTa: [this.item.chiTietMoTa, Validators.maxLength(4000)]
        });
    }

    prepareData(): MatHangModel {
        return { ...this.formGroup.value };
    }

    onSave() {
        if (!this.formGroup.valid) {
            this.validateAllFormFields(this.formGroup);
            return;
        }
        this.isLoadingSubmit$.next(true);

        const model = this.prepareData();
        const rowGuid = this.route.snapshot.paramMap.get('guid')!;
        if (!this.formGroup.valid || this.formGroup.value.idLMH == null || this.formGroup.value.idDVT == null) {
            this.validateAllFormFields(this.formGroup);
            return;
        }
        if (this.isEditMode) {
            this.service.update(rowGuid, model)
                .pipe(finalize(() => this.isLoadingSubmit$.next(false)))
                .subscribe(() => {
                    this.layoutUtilsService.showActionNotification('Cập nhật thành công', MessageType.Update, 3000);
                    this.router.navigate(['/category/item-list']);
                });
        } else {
            this.service.create(model)
                .pipe(finalize(() => this.isLoadingSubmit$.next(false)))
                .subscribe(() => {
                    this.layoutUtilsService.showActionNotification('Thêm mới thành công', MessageType.Create, 3000);
                    this.router.navigate(['/category/item-list']);
                });
        }
    }

    resetForm() {
        this.formGroup.reset();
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

    cancel() {
        this.router.navigate(['/category/item-list']);
    }
}
