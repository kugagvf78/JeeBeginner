import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { InsurancePartnerDTO, InsurancePartnerModel } from '../Model/insurance-partner.model';
import { map, filter } from 'rxjs/operators';
import { HttpEvent, HttpEventType } from '@angular/common/http';

type GetAllResponse = {
  data: InsurancePartnerDTO[];
  visible: boolean;
};

@Injectable({ providedIn: 'root' })
export class InsurancePartnerService {
  private baseUrl = `${environment.apiUrl}/doitacbaohiem`;
  private _items$ = new BehaviorSubject<InsurancePartnerDTO[]>([]);
  public readonly items$ = this._items$.asObservable();
  public readonly isLoading$ = new BehaviorSubject<boolean>(false);
  public Visible: boolean = false;

  constructor(private http: HttpClient) { }

  getAll(): void {
    this.isLoading$.next(true);
    this.http.get<GetAllResponse>(`${this.baseUrl}/getAll`).subscribe({
      next: res => {
        const items = Array.isArray(res.data) ? res.data : [];
        this._items$.next(items);
        this.Visible = res.visible;
        this.isLoading$.next(false);
      },
      error: () => {
        this._items$.next([]);
        this.isLoading$.next(false);
      }
    });
  }

  getById(id: number): Observable<{ data: InsurancePartnerDTO }> {
    return this.http.get<{ data: InsurancePartnerDTO }>(`${this.baseUrl}/${id}/getById`);
  }

  create(model: InsurancePartnerModel): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/create`, model);
  }

  update(id: number, model: InsurancePartnerModel): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}/update`, model);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/delete`);
  }

  import(formData: FormData): Observable<any> {
  return this.http.post(`${this.baseUrl}/import`, formData, {
    reportProgress: true,
    observe: 'events'
  }).pipe(
    filter(event => event.type === HttpEventType.Response), // chỉ lấy response cuối
    map(event => (event as any).body)                       // trả về body
  );
}

  downloadTemplate(): Observable<Blob> {

    return this.http.get(`${this.baseUrl}/download-template`, {
      responseType: 'blob'
    });
  }
}
