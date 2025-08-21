import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OriginService } from '../Service/origin.service';
import { XuatXuDTO } from '../Model/origin.model';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-origin-detail-page',
    templateUrl: './origin-detail-page.component.html',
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
export class OriginDetailPageComponent implements OnInit {
    formGroup!: FormGroup;
    isLoading = true;

    constructor(
        private route: ActivatedRoute,
        private originService: OriginService,
        private router: Router,
        private fb: FormBuilder,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.formGroup = this.fb.group({
            idXuatXu: [''],
            tenXuatXu: [''],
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

        this.originService.getById(id).subscribe({
            next: (res: { data: XuatXuDTO }) => {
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
                this.isLoading = false;
                this.cdr.detectChanges();
            },
        });

        setTimeout(() => {
            if (this.isLoading) {
                this.isLoading = false;
            }
        }, 5000);
    }

    goBack(): void {
        this.router.navigate(['/category/origin-list']);
    }
}
