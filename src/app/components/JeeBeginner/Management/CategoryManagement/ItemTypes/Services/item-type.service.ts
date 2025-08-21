import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { LoaiMatHangDTO, LoaiMatHangModel } from '../Model/item-type.model';
import { environment } from '../../../../../../environments/environment';

type GetAllResponse = {
  data: LoaiMatHangDTO[];
  visible: boolean;
};

@Injectable({ providedIn: 'root' })
export class ItemTypeService {
  private baseUrl = `${environment.apiUrl}/loaimathang`;

  private _items$ = new BehaviorSubject<LoaiMatHangDTO[]>([]);
  public readonly items$: Observable<LoaiMatHangDTO[]> = this._items$.asObservable();

  public readonly isLoading$ = new BehaviorSubject<boolean>(false);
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
        this._items$.next([]);
        this.Visible = false;
        this.isLoading$.next(false);
      },
    });
  }

  fetchAll(): Observable<LoaiMatHangDTO[]> {
    return this.http.get<GetAllResponse>(`${this.baseUrl}/getAll`).pipe(
      map((res) => {
        this.Visible = !!res.visible;
        return Array.isArray(res.data) ? res.data : [];
      })
    );
  }

  create(model: LoaiMatHangModel): Observable<any> {
    return this.http.post(`${this.baseUrl}/create`, model);
  }

  getByGuid(rowGuid: string): Observable<LoaiMatHangModel> {
    return this.http.get<LoaiMatHangModel>(`${this.baseUrl}/${rowGuid}/getByGuid`);
  }

  update(rowGuid: string, model: LoaiMatHangModel): Observable<any> {
    return this.http.put(`${this.baseUrl}/${rowGuid}/update`, model);
  }

  delete(rowGuid: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/${rowGuid}/delete`, null);
  }

  uploadImage(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/upload-image`, formData);
  }

  get itemsValue(): LoaiMatHangDTO[] {
    return this._items$.getValue();
  }
}
