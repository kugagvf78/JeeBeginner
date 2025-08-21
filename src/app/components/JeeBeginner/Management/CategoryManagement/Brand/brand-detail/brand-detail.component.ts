import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NhanHieuDTO } from '../Model/brand.model';
import { BrandService } from '../Service/brand.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { ChangeDetectorRef } from '@angular/core';

@Component({
    selector: 'app-brand-detail',
    templateUrl: './brand-detail.component.html',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        MatIconModule,
        MatCardModule,
        RouterModule,
    ],
})
export class BrandDetailComponent implements OnInit {
    formGroup!: FormGroup;
    isLoading = true;

    constructor(
        private route: ActivatedRoute,
        private brandService: BrandService,
        private router: Router,
        private fb: FormBuilder,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.formGroup = this.fb.group({
            idNhanHieu: [''],
            tenNhanHieu: [''],
            createdDate: [''],
            createdBy: [''],
            modifiedDate: [''],
            modifiedBy: [''],
            idCustomer: [''],
            isDel: [''],
        });

        const idParam = this.route.snapshot.paramMap.get('id');
        console.log('🟡 ID từ route:', idParam);

        if (!idParam || isNaN(+idParam)) {
            console.warn('❌ Không có ID hợp lệ trong route!');
            this.isLoading = false;
            return;
        }

        const id = +idParam;
        console.log('🔵 Gọi API getById với id =', id);

        this.brandService.getById(id).subscribe({
            next: (res: { data: NhanHieuDTO }) => {
                const item = res.data;
                console.log('🟢 Dữ liệu nhận được:', item);

                this.formGroup.patchValue({
                    ...item,
                    isDel: item.isDel ? 'Có' : 'Không',
                });

                this.isLoading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.warn('❌ Lỗi khi gọi API:', err);
                this.isLoading = false;
                this.cdr.detectChanges();
            },
        });

        // Fallback timeout (chống treo UI nếu API không phản hồi)
        setTimeout(() => {
            if (this.isLoading) {
                console.warn('⏱️ Quá 5s không phản hồi, dừng loading tạm');
                this.isLoading = false;
            }
        }, 5000);
    }


    goBack(): void {
        this.router.navigate(['/category/brand-list']);
    }
}
