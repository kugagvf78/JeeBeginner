import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { XuatXuDTO, XuatXuModel } from '../Model/origin.model';

type GetAllResponse = {
  data: XuatXuDTO[];
  visible: boolean;
};

@Injectable({ providedIn: 'root' })
export class OriginService {
  private baseUrl = `${environment.apiUrl}/xuatxu`;

  private _items$ = new BehaviorSubject<XuatXuDTO[]>([]);
  public readonly items$ = this._items$.asObservable();

  public readonly isLoading$ = new BehaviorSubject<boolean>(false);

  // 👇 cờ quyền edit/write để *ngIf trên UI
  public Visible: boolean = false;

  constructor(private http: HttpClient) {}

  getAll(): void {
    this.isLoading$.next(true);
    this.http.get<GetAllResponse>(`${this.baseUrl}/getAll`).subscribe({
      next: (res) => {
        this._items$.next(Array.isArray(res.data) ? res.data : []);
        this.Visible = !!res.visible;
        this.isLoading$.next(false);
      },
      error: () => {
        // có thể 404 khi danh sách rỗng theo backend
        this._items$.next([]);
        this.Visible = false;
        this.isLoading$.next(false);
      }
    });
  }

  getById(id: number): Observable<{ data: XuatXuDTO }> {
    return this.http.get<{ data: XuatXuDTO }>(`${this.baseUrl}/${id}/getById`);
  }

  create(model: XuatXuModel): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(`${this.baseUrl}/create`, model);
  }

  update(id: number, model: XuatXuModel): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}/update`, model);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/delete`);
  }
}
