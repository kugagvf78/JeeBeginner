import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { MatHangDTO, MatHangModel, MatHangDetailDTO } from '../Model/item.model';
import { environment } from '../../../../../../environments/environment';
import { HttpEvent, HttpEventType } from '@angular/common/http';

type GetAllResponse<> = {
  data: MatHangDTO[];
  visible: boolean;
};

@Injectable({ providedIn: 'root' })
export class ItemService {
  private baseUrl = `${environment.apiUrl}/mathang`;

  isLoading$ = new BehaviorSubject<boolean>(false);
  private _items$ = new BehaviorSubject<MatHangDTO[]>([]);
  items$ = this._items$.asObservable();

  // 👇 cờ quyền edit để *ngIf trên UI
  public Visible: boolean = false;

  constructor(private http: HttpClient) { }

  getAll(): void {
    this.isLoading$.next(true);
    this.http
      .get<GetAllResponse>(`${this.baseUrl}/getAll`)
      .pipe(finalize(() => this.isLoading$.next(false)))
      .subscribe({
        next: (res) => {
          this._items$.next(Array.isArray(res.data) ? res.data : []);
          this.Visible = !!res.visible;
        },
        error: () => {
          this._items$.next([]);
          this.Visible = false;
        },
      });
  }

  getByIdDetail(rowGuid: string): Observable<MatHangDetailDTO> {
    return this.http.get<MatHangDetailDTO>(`${this.baseUrl}/${rowGuid}/detail`);
  }

  create(model: MatHangModel) {
    return this.http.post(`${this.baseUrl}/create`, model);
  }

  update(rowGuid: string, model: MatHangModel) {
    return this.http.put(`${this.baseUrl}/${rowGuid}/update`, model);
  }

  delete(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}/delete`);
  }

  // ⚠️ Hai API phụ cũng đang trả { data, visible } → map về mảng
  getAllLoaiMatHang(): Observable<any[]> {
    return this.http
      .get<GetAllResponse>(`${environment.apiUrl}/loaimathang/getAll`)
      .pipe(map((res) => (Array.isArray(res.data) ? res.data : [])));
  }

  getAllDonViTinh(): Observable<any[]> {
    return this.http
      .get<GetAllResponse>(`${environment.apiUrl}/donvitinh/getAll`)
      .pipe(map((res) => (Array.isArray(res.data) ? res.data : [])));
  }

  import(fileData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/import`, fileData);
  }

  downloadTemplate(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/download-template`, { responseType: 'blob' });
  }
}
