import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { finalize, map, catchError } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { PermissionModel, PermissionDTO } from '../Model/permission.model';
import { environment } from '../../../../../../environments/environment';

type GetAllResponse = {
  data: PermissionDTO[];
  visible: boolean;
};

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private baseUrl = `${environment.apiUrl}/permission`;

  isLoading$ = new BehaviorSubject<boolean>(false);
  private _permissions$ = new BehaviorSubject<PermissionDTO[]>([]);
  permissions$: Observable<PermissionDTO[]> = this._permissions$.asObservable();

  public visible: boolean = false;

  constructor(private http: HttpClient) {}

  getAll(): void {
    this.isLoading$.next(true);
    this.http
      .get<GetAllResponse>(`${this.baseUrl}/getAll`)
      .pipe(
        map((res) => {
          // Kiểm tra và chuẩn hóa dữ liệu
          if (!Array.isArray(res.data)) {
            console.error('API returned invalid data format:', res.data);
            return { data: [], visible: false };
          }
          // Đảm bảo dữ liệu khớp với PermissionDTO
          const validatedData = res.data.map(item => ({
            id_permit: item.id_permit ?? '',
            tenquyen: item.tenquyen ?? '',
            description: item.description ?? '',
          }));
          return { data: validatedData, visible: !!res.visible };
        }),
        catchError((error) => {
          console.error('Error fetching permissions:', error);
          this._permissions$.next([]);
          this.visible = false;
          return throwError(() => new Error('Failed to fetch permissions'));
        }),
        finalize(() => this.isLoading$.next(false))
      )
      .subscribe({
        next: (res) => {
          this._permissions$.next(res.data);
          this.visible = res.visible;
        }
      });
  }

  getById(id: number): Observable<PermissionDTO> {
    return this.http.get<PermissionDTO>(`${this.baseUrl}/${id}/GetPermissionById`).pipe(
      map(item => ({
        id_permit: item.id_permit ?? '',
        tenquyen: item.tenquyen ?? '',
        description: item.description ?? '',
      })),
      catchError((error) => {
        console.error(`Error fetching permission with id ${id}:`, error);
        return throwError(() => new Error(`Failed to fetch permission with id ${id}`));
      })
    );
  }

  create(model: PermissionModel): Observable<any> {
    return this.http.post(`${this.baseUrl}/create`, model).pipe(
      catchError((error) => {
        console.error('Error creating permission:', error);
        return throwError(() => new Error('Failed to create permission'));
      })
    );
  }

  update(id: number, model: PermissionModel): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}/update`, model).pipe(
      catchError((error) => {
        console.error(`Error updating permission with id ${id}:`, error);
        return throwError(() => new Error(`Failed to update permission with id ${id}`));
      })
    );
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`).pipe(
      catchError((error) => {
        console.error(`Error deleting permission with id ${id}:`, error);
        return throwError(() => new Error(`Failed to delete permission with id ${id}`));
      })
    );
  }
}