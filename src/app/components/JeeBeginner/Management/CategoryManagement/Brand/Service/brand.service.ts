import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { NhanHieuDTO, NhanHieuModel } from '../Model/brand.model';

type GetAllResponse = {
  data: NhanHieuDTO[];
  visible: boolean;
};

@Injectable({ providedIn: 'root' })
export class BrandService {
  private baseUrl = `${environment.apiUrl}/nhanhieu`;
  private _items$ = new BehaviorSubject<NhanHieuDTO[]>([]);
  public readonly items$ = this._items$.asObservable();
  public readonly isLoading$ = new BehaviorSubject<boolean>(false);

  public Visible:boolean = false;
  constructor(private http: HttpClient) {}

  getAll(): void {
    this.isLoading$.next(true);
    this.http.get<GetAllResponse>(`${this.baseUrl}/getAll`).subscribe({
      next: res => {
        const items = Array.isArray(res.data) ? res.data : [];
        this._items$.next(items);
        this.Visible = !!res.visible;
        this.isLoading$.next(false);
      },
      error: () => {
        this._items$.next([]);
        this.Visible = false;
        this.isLoading$.next(false);
      }
    });
  }

  getById(id: number): Observable<{ data: NhanHieuDTO }> {
  return this.http.get<{ data: NhanHieuDTO }>(`${this.baseUrl}/${id}/getById`);
}

  create(model: NhanHieuModel): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/create`, model);
  }

  update(id: number, model: NhanHieuModel): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}/update`, model);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/delete`);
  }
}
