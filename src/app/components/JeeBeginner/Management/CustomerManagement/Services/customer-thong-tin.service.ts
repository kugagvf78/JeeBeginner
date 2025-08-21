import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { HttpUtilsService } from '../../../_core/utils/http-utils.service';
import { ResultModel } from '../../../_core/models/_base.model';
import { environment } from '../../../../../environments/environment';
import { CustomerAppStatusModel, CustomerResetPasswordModel } from '../Model/customer-management.model';
import {
  GroupingState,
  ITableState,
  PaginatorState,
  SortState,
} from '../../../../../_metronic/shared/crud-table';
import { AppCustomerDTO } from '../Model/customer-management.model';
import { CustomerAppGiaHanModel } from '../Model/customer-management.model';
import { CustomerAddDeletAppModel } from '../Model/customer-management.model';

@Injectable({
  providedIn: 'root'
})
export class CustomerThongTinService {
  private _items$ = new BehaviorSubject<AppCustomerDTO[]>([]);
  private _isLoading$ = new BehaviorSubject<boolean>(false);

  // Table state
  private _tableState: ITableState = {
    filter: {},
    paginator: new PaginatorState(),
    sorting: new SortState(),
    searchTerm: '',
    grouping: new GroupingState(),
    entityId: undefined,
  };

  constructor(private http: HttpClient, private httpUtils: HttpUtilsService) { }

  // Observables
  get items$(): Observable<AppCustomerDTO[]> {
    return this._items$.asObservable();
  }
  get isLoading$(): Observable<boolean> {
    return this._isLoading$.asObservable();
  }

  // ✅ Bổ sung các getter để component dùng
  get grouping(): GroupingState {
    return this._tableState.grouping;
  }
  get paginator(): PaginatorState {
    return this._tableState.paginator;
  }
  get sorting(): SortState {
    return this._tableState.sorting;
  }

  /** Lấy dữ liệu */
  fetch(): void {
    this._isLoading$.next(true);
    this.findData(this._tableState).subscribe({
      next: (res) => {
        if (res.panigator && typeof res.panigator.TotalCount === 'number') {
          this._tableState.paginator.total = res.panigator.TotalCount;
        } else {
          this._tableState.paginator.total = 0;
        }
        this._isLoading$.next(false);
      },
      error: () => this._isLoading$.next(false),
    });
  }

  patchState(patch: Partial<ITableState>): void {
    this._tableState = { ...this._tableState, ...patch };
    this.fetch();
  }

  fetchStateSort(patch: Partial<ITableState>): void {
    this._tableState = { ...this._tableState, ...patch };
    this.fetch();
  }

  /** Gọi API */
  private findData(state: ITableState): Observable<ResultModel<AppCustomerDTO>> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    const url = `${environment.apiUrl}/customer/DS_InfoApp/${state.filter['CustomerID']}`;
    return this.http.get<ResultModel<AppCustomerDTO>>(url, { headers: httpHeaders });
  }

  /** Lấy thông tin 1 khách hàng */
  getCustomer(CustomerID: number): Observable<any> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    const url = `${environment.apiUrl}/customer/${CustomerID}`;
    return this.http.get<any>(url, { headers: httpHeaders });
  }

  public updateStatus(item: CustomerAppStatusModel): Observable<any> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    const url = `${environment.apiUrl}/UpdateStatus`;
    return this.http.post<any>(url, item, { headers: httpHeaders });
  }

  public updateCustomerResetPasswordModel(item: CustomerResetPasswordModel): Observable<any> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    const url = `${environment.apiUrl}/UpdateCustomerResetPassword`; // đúng endpoint backend
    return this.http.post<any>(url, item, { headers: httpHeaders });
  }

  public UpdateLock(customerId: number): Observable<any> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    const url = `${environment.apiUrl}/UpdateLock/${customerId}`;
    return this.http.get<any>(url, { headers: httpHeaders });
  }

  public UpdateUnLock(customerId: number): Observable<any> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    const url = `${environment.apiUrl}/UpdateUnLock/${customerId}`;
    return this.http.get<any>(url, { headers: httpHeaders });
  }

  UpdateCustomerAppGiaHanModel(model: CustomerAppGiaHanModel): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/UpdateGiaHan`, model, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  UpdateCustomerAddDeletAppModel(model: CustomerAddDeletAppModel): Observable<any> {
    return this.http.post(`${environment.apiUrl}/update-add-delete-app`, model);
  }

  getInfoAppByCustomerID(customerID: number): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/InfoApp/${customerID}`, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }
}
