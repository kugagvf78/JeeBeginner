import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-import-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './import-dialog.component.html'
})
export class ImportDialogComponent {
  @Input() title: string = ''; 

  @Output() cancel = new EventEmitter<void>();
  @Output() fileSelected = new EventEmitter<File>();
  @Output() import = new EventEmitter<void>();
  @Output() downloadTemplate = new EventEmitter<void>();

  selectedFile: File | null = null;

  onCancel() {
    this.cancel.emit();
  }

  onFileSelected(event: any, fileInput: HTMLInputElement) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.fileSelected.emit(file);
    }
    fileInput.value = '';
  }

  onImport() {
    this.import.emit();
  }

  onDownloadTemplate() {
    this.downloadTemplate.emit();
  }
}
