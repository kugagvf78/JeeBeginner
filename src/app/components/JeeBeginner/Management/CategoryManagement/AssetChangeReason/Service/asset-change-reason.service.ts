import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { finalize, tap } from 'rxjs/operators';
import { AssetChangeReasonDTO, AssetChangeReasonModel } from '../Model/asset-change-reason.model';
import { environment } from '../../../../../../environments/environment';

type GetAllResponse = {
  data: AssetChangeReasonDTO[];
  visible: boolean;
};

@Injectable({ providedIn: 'root' })
export class AssetChangeReasonService {
  private baseUrl = `${environment.apiUrl}/lydotanggiamtaisn`;

  private _items$ = new BehaviorSubject<AssetChangeReasonDTO[]>([]);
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

  create(model: AssetChangeReasonModel): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/create`, model);
  }

  update(id: number, model: AssetChangeReasonModel): Observable<any> {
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
