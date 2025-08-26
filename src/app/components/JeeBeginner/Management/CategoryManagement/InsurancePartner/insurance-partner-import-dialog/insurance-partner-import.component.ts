import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { InsurancePartnerService } from '../Service/insurance-partner.service';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { ImportDialogComponent } from '../../import-dialog/import-dialog.component';

@Component({
    selector: 'app-insurance-partner-import-dialog',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatIconModule,
        ImportDialogComponent
    ],
    // ❌ bỏ providers: [InsurancePartnerService] đi
    template: `
    <app-import-dialog
      title="IMPORT DỮ LIỆU ĐỐI TÁC BẢO HIỂM"
      selectFileIcon="upload_file"
      (cancel)="onCancel()"
      (fileSelected)="onFileSelected($event)"
      (import)="onImport()"
      (downloadTemplate)="onDownloadTemplate()">
    </app-import-dialog>
  `
})
export class InsurancePartnerImportDialogComponent {
    selectedFile: File | null = null;

    constructor(
        public dialogRef: MatDialogRef<InsurancePartnerImportDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private insurancePartnerService: InsurancePartnerService,   // lấy từ root, không phải instance mới
        private layoutUtilsService: LayoutUtilsService
    ) { }

    onFileSelected(file: File): void {
        this.selectedFile = file;
    }

    onImport(): void {
        if (!this.selectedFile) {
            this.layoutUtilsService.showError('Vui lòng chọn file để import.');
            return;
        }

        const formData = new FormData();
        formData.append('file', this.selectedFile);

        this.insurancePartnerService.import(formData).subscribe({
            next: () => {
                this.layoutUtilsService.showActionNotification(
                    'Import thành công',
                    MessageType.Create,
                    3000
                );
                this.dialogRef.close({ status: 'imported', file: this.selectedFile });
            },
            error: (err: any) => {
                this.layoutUtilsService.showError(
                    err?.error?.message || 'Có lỗi xảy ra khi import file.'
                );
            }
        });
    }

    onDownloadTemplate(): void {
        this.insurancePartnerService.downloadTemplate().subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'InsurancePartner_Template.xlsx';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            },
            error: () => {
                this.layoutUtilsService.showError('Tải file mẫu thất bại.');
            }
        });
    }

    onCancel(): void {
        this.dialogRef.close();
    }
}