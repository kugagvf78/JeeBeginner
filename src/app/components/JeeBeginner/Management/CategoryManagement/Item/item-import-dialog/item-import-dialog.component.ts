import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { ItemService } from '../Service/item.service';
import { HttpEventType } from '@angular/common/http';
import { LayoutUtilsService, MessageType } from '../../../../_core/utils/layout-utils.service';

@Component({
    selector: 'app-item-import-dialog',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatIconModule
    ],
    templateUrl: './item-import-dialog.component.html',
})
export class ItemImportDialogComponent {
    selectedFile: File | null = null;
    isUploading = false;

    constructor(
        public dialogRef: MatDialogRef<ItemImportDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private service: ItemService,
        private layoutUtilsService: LayoutUtilsService
    ) { }

    onFileSelected(event: Event, input: HTMLInputElement): void {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (file) {
            this.selectedFile = file;
            console.log('File selected:', file.name);
        } else {
            console.log('No file selected');
            this.selectedFile = null;
        }
        input.value = ''; // reset input element để có thể chọn lại file giống cũ nếu muốn
    }

    onImport(): void {
  if (!this.selectedFile) {
    this.layoutUtilsService.showError('Vui lòng chọn file để import.');
    return;
  }

  const formData = new FormData();
  formData.append('file', this.selectedFile);

  this.service.import(formData).subscribe({
    next: (res) => {
      // Có thể console.log để debug res xem backend trả gì
      console.log('Import response:', res);

      this.layoutUtilsService.showActionNotification(
        'Import thành công',
        MessageType.Create,
        3000
      );
      this.dialogRef.close({ status: 'imported', file: this.selectedFile });
    },
    error: (err: any) => {
      console.error('Import error:', err);
      this.layoutUtilsService.showError(
        err?.error?.message || 'Có lỗi xảy ra khi import file.'
      );
    }
  });
}

    onDownloadTemplate(): void {
        this.service.downloadTemplate().subscribe({
            next: (blob) => {
                const link = document.createElement('a');
                link.href = window.URL.createObjectURL(blob);
                link.download = 'Template_Item.xlsx';
                link.click();
                window.URL.revokeObjectURL(link.href);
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
