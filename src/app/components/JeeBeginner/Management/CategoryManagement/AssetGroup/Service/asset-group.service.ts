import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { finalize, tap } from 'rxjs/operators';
import { AssetGroupDTO, AssetGroupModel } from '../Model/asset-group.model';
import { environment } from '../../../../../../environments/environment';

type GetAllResponse = {
  data: AssetGroupDTO[];
  visible: boolean;
};

@Injectable({ providedIn: 'root' })
export class AssetGroupService {
  private baseUrl = `${environment.apiUrl}/nhomtaisan`;

  private _items$ = new BehaviorSubject<AssetGroupDTO[]>([]);
  private _isLoading$ = new BehaviorSubject<boolean>(false);

  items$ = this._items$.asObservable();
  isLoading$ = this._isLoading$.asObservable();

  public Visible: boolean = false;

  constructor(private http: HttpClient) {}

  getAll(): void {
    this._isLoading$.next(true);
    this.http
      .get<GetAllResponse>(`${this.baseUrl}/getAll`)
      .pipe(
        tap((res) => {
          this._items$.next(Array.isArray(res.data) ? res.data : []);
          this.Visible = !!res.visible;
        }),
        finalize(() => this._isLoading$.next(false))
      )
      .subscribe({
        error: () => {
          this._items$.next([]);
          this.Visible = false;
        },
      });
  }

  getById(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}/getById`);
  }

  create(model: AssetGroupModel): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/create`, model);
  }

  update(id: number, model: AssetGroupModel): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}/update`, model);
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}/delete`);
  }

  import(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/import`, formData);
  }

  downloadTemplate(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/download-template`, { responseType: 'blob' });
  }
}
