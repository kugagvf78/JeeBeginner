import { Component, OnInit, OnDestroy, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatTable, MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BehaviorSubject, Subject, forkJoin } from 'rxjs';
import { switchMap, takeUntil, map } from 'rxjs/operators';
import { AccountPermitService } from './account-permit.service';
import { PermissionDTO, PermissionRow, UpdateAccountPermitDTO } from './account-permit.model';
import { LayoutUtilsService, MessageType } from '../../../_core/utils/layout-utils.service';
import { PaginatorState } from '../../../../../_metronic/shared/crud-table/models/paginator.model';
import { PaginatorComponent } from '../../../../../_metronic/shared/crud-table/components/paginator/paginator.component';
import { MatTableDataSource } from '@angular/material/table';

@Component({
    selector: 'app-account-permit',
    styleUrls: ['./account-permit.component.scss'],
    standalone: true,
    imports: [
        CommonModule, MatTableModule, MatCheckboxModule,
        MatButtonModule, MatIconModule, MatTooltipModule, MatProgressSpinnerModule,
        PaginatorComponent
    ],
    templateUrl: './account-permit.component.html',
})
export class AccountPermitComponent implements OnInit, OnDestroy {
    @ViewChild(MatTable) table!: MatTable<PermissionRow>;
    userId = '';
    username = '';
    displayName: string | null = null;

    displayedColumns: string[] = ['stt', 'id', 'name', 'checked', 'edit'];
    rows: PermissionRow[] = [];
    dataSource = new MatTableDataSource<PermissionRow>();
    paginator = new PaginatorState();
    filteredData: PermissionRow[] = [];
    fullData: PermissionRow[] = [];

    saving$ = new BehaviorSubject<boolean>(false);
    private destroy$ = new Subject<void>();

    constructor(
        public service: AccountPermitService,
        private route: ActivatedRoute,
        private router: Router,
        private cdr: ChangeDetectorRef,
        private layoutUtilsService: LayoutUtilsService
    ) {
        this.paginator.page = 1;
        this.paginator.pageSize = 10; // Kích thước trang mặc định
    }

    ngOnInit(): void {
        this.route.paramMap
            .pipe(
                map(pm => pm.get('userId') || ''),
                switchMap(userId => {
                    if (!userId) {
                        this.router.navigate(['/account']);
                        throw new Error('Missing userId');
                    }
                    this.userId = userId;
                    this.displayName = this.route.snapshot.queryParamMap.get('name');
                    return forkJoin([
                        this.service.getAllPermissions(),
                        this.service.getPermitSets(userId), // Gửi GUID
                    ]);
                }),
                takeUntil(this.destroy$)
            )
            .subscribe({
                next: ([all, sets]) => {
                    const direct = new Set(sets.direct);
                    const effective = new Set(sets.effective);
                    const dEdit = sets.directEdit || {};
                    const eEdit = sets.effectiveEdit || {};

                    this.fullData = (all as PermissionDTO[]).map(p => {
                        const eff = effective.has(p.id_permit);
                        const isDirect = direct.has(p.id_permit);
                        const viaGroup = eff && !isDirect;
                        const editEff = !!eEdit[p.id_permit];
                        const editDirect = !!dEdit[p.id_permit];

                        return {
                            id_permit: p.id_permit,
                            tenquyen: p.tenquyen,
                            description: p.description,
                            checked: eff,
                            edit: viaGroup ? editEff : editDirect,
                            viaGroup,
                            disabled: viaGroup,
                            editDisabled: viaGroup || !eff,
                        } as PermissionRow;
                    });

                    this.rows = [...this.fullData];

                    this.paginator.total = this.fullData.length;
                    this.applyFilters();

                    if (this.table) this.table.renderRows();
                    this.cdr.detectChanges();
                },
                error: () => {
                    this.rows = [];
                }
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    onToggleChecked(row: PermissionRow, ev: any): void {
        const checked = !!ev?.checked;
        if (row.viaGroup) return;
        row.checked = checked;
        if (!row.checked) {
            row.edit = false;
            row.editDisabled = true;
        } else {
            row.editDisabled = false;
        }
    }

    onToggleEdit(row: PermissionRow, ev: any): void {
        if (row.viaGroup || row.editDisabled) return;
        row.edit = !!ev?.checked;
    }

    save(): void {
        this.rows = [...this.fullData];

        const payload: UpdateAccountPermitDTO = this.rows
            .filter(r => r.checked && !r.viaGroup)
            .map(r => ({ id_permit: r.id_permit, edit: !!r.edit }));
        this.saving$.next(true);
        this.service.updateUserPermissions(this.userId, payload).subscribe({
            next: (res) => {
                console.log("Kết quả BE trả về:", res);
                this.saving$.next(false);
                this.layoutUtilsService.showActionNotification(
                    'Lưu thành công',
                    MessageType.Update,
                    3000
                );
            },
            error: (err) => {
                this.saving$.next(false);
                this.layoutUtilsService.showError(
                    err?.error?.message || 'Có lỗi xảy ra khi lưu.'
                );
            },
        });
    }

    back(): void {
        this.router.navigate(['/account']);
    }

    paginate(event: PaginatorState): void {
        this.paginator = event;
        this.applyPagination();
    }

    applyPagination(): void {
        const start = (this.paginator.page - 1) * this.paginator.pageSize;
        const end = start + this.paginator.pageSize;
        this.dataSource.data = this.filteredData.slice(start, end);
        if (this.table) this.table.renderRows();
    }

    applyFilters(): void {
        this.filteredData = [...this.fullData]; // Hiện tại không có bộ lọc, có thể thêm logic search nếu cần
        this.paginator.total = this.filteredData.length;
        this.applyPagination();
    }

    getHeight(): string {
        return window.innerHeight - 259 + 'px'; // Điều chỉnh chiều cao phù hợp
    }
}