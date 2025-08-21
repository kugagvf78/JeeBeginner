import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { DonViTinhDTO, DonViTinhModel } from '../Model/unit.model';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../../../../../environments/environment';

type GetAllResponse = {
  data: DonViTinhDTO[];
  visible: boolean;
};

@Injectable({ providedIn: 'root' })
export class UnitService {
  private baseUrl = `${environment.apiUrl}/donvitinh`;

  private _items$ = new BehaviorSubject<DonViTinhDTO[]>([]);
  public readonly items$ = this._items$.asObservable();

  public readonly isLoading$ = new BehaviorSubject<boolean>(false);

  public Visible: boolean = false;

  constructor(private http: HttpClient) {}

  getAll(): void {
    this.isLoading$.next(true);
    this.http.get<GetAllResponse>(`${this.baseUrl}/getAll`).subscribe({
      next: (res) => {
        this._items$.next(Array.isArray(res.data) ? res.data : []);
        this.Visible = !!res.visible;        // <-- hứng từ backend
        this.isLoading$.next(false);
      },
      error: () => {
        this._items$.next([]);
        this.Visible = false;                // tùy ý: reset về false khi lỗi
        this.isLoading$.next(false);
      }
    });
  }

  getById(id: number): Observable<DonViTinhDTO> {
    return this.http.get<DonViTinhDTO>(`${this.baseUrl}/${id}/getById`);
  }

  create(model: DonViTinhModel): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/create`, model);
  }

  update(id: number, model: DonViTinhModel): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}/update`, model);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/delete`);
  }

  exportExcel(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/export-excel`, { responseType: 'blob' });
  }
}
