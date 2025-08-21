import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { AccountDTO, AccountModel } from '../Model/account-management.model';
import { PartnerFilterDTO } from '../../PartnerManagement/Model/partner-management.model';
import { catchError } from 'rxjs/operators';

export interface TableState<T = any> {
  paginator: { pageIndex: number; pageSize: number; total: number };
  filter: any;
  sorting: { column: string; direction: string };
  searchTerm: string;
  grouping: any;
}

@Injectable({ providedIn: 'root' })
export class AccountManagementService {
  private apiUrl = environment.apiUrl + '/account';

  // ✅ Public để dùng trong HTML: *ngIf="accountManagementService.Visible"
  public Visible: boolean = false;

  private _items$ = new BehaviorSubject<AccountDTO[]>([]);
  private _isLoading$ = new BehaviorSubject<boolean>(false);
  private _isFirstLoading$ = new BehaviorSubject<boolean>(true);
  private _errorMessage$ = new BehaviorSubject<string>('');
  private _tableState$ = new BehaviorSubject<TableState>({
    paginator: { pageIndex: 0, pageSize: 10, total: 0 },
    filter: {},
    sorting: { column: '', direction: '' },
    searchTerm: '',
    grouping: {},
  });

  get items$(): Observable<AccountDTO[]> {
    return this._items$.asObservable();
  }
  get isLoading$(): Observable<boolean> {
    return this._isLoading$.asObservable();
  }
  get isFirstLoading$(): Observable<boolean> {
    return this._isFirstLoading$.asObservable();
  }
  get errorMessage$(): Observable<string> {
    return this._errorMessage$.asObservable();
  }

  constructor(private http: HttpClient) {}

  // ✅ Gọi API /account/getAll → gán this.Visible và danh sách tài khoản
  getAll(): void {
    this._isLoading$.next(true);
    this._errorMessage$.next('');
    this.http
      .get<{ data: AccountDTO[]; visible: boolean }>(`${this.apiUrl}/getAll`)
      .pipe(
        catchError((err) => {
          this._errorMessage$.next(err?.message || 'Lỗi khi tải danh sách tài khoản!');
          return of({ data: [], visible: false });
        })
      )
      .subscribe((res) => {
        this.Visible = res.visible; // 👈 Quan trọng
        this._items$.next(res.data || []);
        this._tableState$.value.paginator.total = res.data.length;
        this._isLoading$.next(false);
      });
  }

  getById(id: number): Observable<AccountModel> {
    return this.http.get<AccountModel>(`${this.apiUrl}/${id}/GetAccountByRowID`);
  }

  getAccountModelByRowID(id: number): Observable<{ message: string; data: AccountModel }> {
    return this.http.get<{ message: string; data: AccountModel }>(`${this.apiUrl}/${id}/GetAccountByRowID`);
  }

  createAccount(model: AccountModel): Observable<{ message: string; id: number }> {
    return this.http.post<{ message: string; id: number }>(`${this.apiUrl}/create`, model);
  }

  updateAccount(model: AccountModel): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/${model.rowId}/update`, model);
  }

  lockAccount(id: number, note: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/${id}/lock?note=${encodeURIComponent(note)}`,
      {}
    );
  }

  unlockAccount(id: number, note: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/${id}/unlock?note=${encodeURIComponent(note)}`,
      {}
    );
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  getPartnerFilters(): Observable<{ message: string; data: PartnerFilterDTO[] }> {
    return this.http.get<{ message: string; data: PartnerFilterDTO[] }>(`${this.apiUrl}/GetFilterPartner`);
  }

  patchTableState(patch: Partial<TableState>) {
    const newState = { ...this._tableState$.value, ...patch };
    this._tableState$.next(newState);
  }

  resetState() {
    this._items$.next([]);
    this._tableState$.next({
      paginator: { pageIndex: 0, pageSize: 10, total: 0 },
      filter: {},
      sorting: { column: '', direction: '' },
      searchTerm: '',
      grouping: {},
    });
    this._isLoading$.next(false);
    this._isFirstLoading$.next(true);
    this._errorMessage$.next('');
  }
}
