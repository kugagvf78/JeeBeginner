import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, Subscription } from 'rxjs';
import { Injectable } from '@angular/core';
import { catchError, finalize, tap } from 'rxjs/operators';
import { environment } from '../../../../../environments/environment';
import { HttpUtilsService } from '../../../_core/utils/http-utils.service';
import { PartnerDTO, PartnerModel } from '../Model/partner-management.model';
import { AccountStatusModel } from '../../AccountManagement/Model/account-management.model';
import { GroupingState, ITableState, PaginatorState, SortState } from '../../../../../_metronic/shared/crud-table';
import { AppListDTO } from '../../CustomerManagement/Model/customer-management.model';
import { parse } from 'date-fns';

const API_PARTNER_URL = environment.apiUrl + '/partner';
const DEFAULT_STATE: ITableState = {
  filter: {},
  paginator: new PaginatorState(),
  sorting: new SortState(),
  searchTerm: '',
  grouping: new GroupingState(),
  entityId: undefined,
};

@Injectable({ providedIn: 'root' })
export class PartnerManagementService {
  private _allItems: PartnerDTO[] = [];
  private _items$ = new BehaviorSubject<PartnerDTO[]>([]);
  private _isLoading$ = new BehaviorSubject<boolean>(false);
  private _isFirstLoading$ = new BehaviorSubject<boolean>(true);
  private _tableState$ = new BehaviorSubject<ITableState>(DEFAULT_STATE);
  private _errorMessage = new BehaviorSubject<string>('');
  private _subscriptions: Subscription[] = [];
  private _appCodes$ = new BehaviorSubject<AppListDTO[]>([]);
  private _tableAppCodeState$ = new BehaviorSubject<ITableState>(DEFAULT_STATE);

  public Visible: boolean = false;

  constructor(private http: HttpClient, private httpUtils: HttpUtilsService) { }

  get appCode$() { return this._appCodes$.asObservable(); }
  get items$() { return this._items$.asObservable(); }
  get isLoading$() { return this._isLoading$.asObservable(); }
  get isFirstLoading$() { return this._isFirstLoading$.asObservable(); }
  get errorMessage$() { return this._errorMessage.asObservable(); }
  get subscriptions() { return this._subscriptions; }
  get tableAppCodeState$() { return this._tableAppCodeState$.asObservable(); }
  get paginator() { return this._tableState$.value.paginator; }
  get paginatorAppList() { return this._tableAppCodeState$.value.paginator; }
  get filter() { return this._tableState$.value.filter; }
  get sorting() { return this._tableState$.value.sorting; }
  get searchTerm() { return this._tableState$.value.searchTerm; }
  get grouping() { return this._tableState$.value.grouping; }

  public fetch() {
    this._isLoading$.next(true);
    this._errorMessage.next('');
    const httpHeaders = this.httpUtils.getHTTPHeaders();

    this.http.get<any>(`${API_PARTNER_URL}/all`, { headers: httpHeaders })
      .pipe(
        tap((res) => {
          if (res && res.status === 1) {
            this.Visible = res.visible ?? true;
            this._allItems = res.data || [];
            this.clientSideFilter();
          } else {
            this._errorMessage.next(res.message || 'Lỗi lấy danh sách đối tác');
            this._items$.next([]);
          }
        }),
        finalize(() => this._isLoading$.next(false))
      )
      .subscribe();
  }

  private clientSideFilter() {
    const state = this._tableState$.value;
    let result = [...this._allItems];

    if (state.searchTerm) {
      const term = state.searchTerm.toLowerCase();
      result = result.filter(x =>
        x.code?.toLowerCase().includes(term) ||
        x.partnerName?.toLowerCase().includes(term) ||
        x.contactName?.toLowerCase().includes(term)
      );
    }

    const { status, ngaybatdausudung, ngayhethan } = state.filter;
    if (status && status !== '-1') {
      result = result.filter(x => x.isLock == status);
    }
    if (ngaybatdausudung) {
      const bd = new Date(ngaybatdausudung).getTime();
      result = result.filter(x => {
        if (!x.joinDate) return false;
        const joinDate = parse(x.joinDate, 'dd/MM/yyyy', new Date());
        return joinDate.getTime() >= bd;
      });
    }
    if (ngayhethan) {
      const kt = new Date(ngayhethan).getTime();
      result = result.filter(x => {
        if (!x.joinDate) return false;
        const joinDate = parse(x.joinDate, 'dd/MM/yyyy', new Date());
        return joinDate.getTime() <= kt;
      });
    }

    if (state.sorting?.column) {
      const { column, direction } = state.sorting;
      result.sort((a, b) => {
        let valA = (a as any)[column];
        let valB = (b as any)[column];

        if (typeof valA === 'boolean') valA = valA ? 1 : 0;
        if (typeof valB === 'boolean') valB = valB ? 1 : 0;

        const res = valA > valB ? 1 : valA < valB ? -1 : 0;
        return direction === 'asc' ? res : -res;
      });
    }

    const { page, pageSize } = state.paginator;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const pagedResult = result.slice(start, end);

    this._items$.next(pagedResult);
    this._tableState$.value.paginator.total = result.length;
  }

  public fetchStateSort(patch: Partial<ITableState>) {
    this.patchStateWithoutFetch(patch);
    this.fetch();
  }

  public patchStateWithoutFetch(patch: Partial<ITableState>) {
    const newState = Object.assign(this._tableState$.value, patch);
    this._tableState$.next(newState);
  }

  public patchState(patch: Partial<ITableState>) {
    const newState = Object.assign(this._tableState$.value, patch);
    this._tableState$.next(newState);
    this.clientSideFilter();
  }

  createPartner(item: PartnerModel): Observable<any> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    return this.http.post<any>(`${API_PARTNER_URL}/create`, item, { headers: httpHeaders });
  }

  updatePartner(item: PartnerModel): Observable<any> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    return this.http.put<any>(`${API_PARTNER_URL}/update`, item, { headers: httpHeaders });
  }

  deletePartner(id: number): Observable<any> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    return this.http.delete<any>(`${API_PARTNER_URL}/${id}`, { headers: httpHeaders });
  }

  getPartnerModelByRowID(RowID: number): Observable<any> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    return this.http.get<any>(`${API_PARTNER_URL}/${RowID}`, { headers: httpHeaders });
  }

  lockPartner(id: number, note: string): Observable<{ status: number; message: string }> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    return this.http.post<any>(
      `${API_PARTNER_URL}/${id}/lock`,
      {},
      { headers: httpHeaders, params: { note } }
    ).pipe(
      catchError((error) => {
        console.error('Error locking partner:', error);
        return of({ status: 0, message: 'Khóa đối tác thất bại' });
      })
    );
  }

  unlockPartner(id: number, note: string): Observable<{ status: number; message: string }> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    return this.http.post<any>(
      `${API_PARTNER_URL}/${id}/unlock`,
      {},
      { headers: httpHeaders, params: { note } }
    ).pipe(
      catchError((error) => {
        console.error('Error unlocking partner:', error);
        return of({ status: 0, message: 'Mở khóa đối tác thất bại' });
      })
    );
  }

  getFilters(): Observable<any> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    return this.http.get<any>(`${API_PARTNER_URL}/filters`, { headers: httpHeaders });
  }
}
