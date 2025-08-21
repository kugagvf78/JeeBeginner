import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { AssetGroupService } from '../Service/asset-group.service';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';
import { ImportDialogComponent } from '../../import-dialog/import-dialog.component';

@Component({
    selector: 'app-asset-group-import-dialog',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatIconModule,
        ImportDialogComponent
    ],
    providers: [AssetGroupService],
    template: `
    <app-import-dialog
      title="IMPORT DỮ LIỆU NHÓM TÀI SẢN"
      selectFileIcon="upload_file"
      (cancel)="onCancel()"
      (fileSelected)="onFileSelected($event)"
      (import)="onImport()"
      (downloadTemplate)="onDownloadTemplate()">
    </app-import-dialog>
  `
})
export class AssetGroupImportDialogComponent {
    selectedFile: File | null = null;

    constructor(
        public dialogRef: MatDialogRef<AssetGroupImportDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private service: AssetGroupService,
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
        this.service.import(formData).subscribe({
            next: () => {
                this.layoutUtilsService.showActionNotification(
                    'Import thành công',
                    MessageType.Create,
                    3000
                );
                this.dialogRef.close({ status: 'imported', file: this.selectedFile });
            },
            error: err => {
                this.layoutUtilsService.showError(
                    err?.error?.message || 'Có lỗi xảy ra khi import file.'
                );
            }
        });
    }

    onDownloadTemplate(): void {
        this.service.downloadTemplate().subscribe((blob) => {
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.download = 'Template_AssetGroup.xlsx';
            link.click();
        });
    }

    onCancel(): void {
        this.dialogRef.close();
    }
}
