import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, Subscription } from 'rxjs';
import { Injectable, OnDestroy } from '@angular/core';
import { HttpUtilsService } from '../../../_core/utils/http-utils.service';
import { ResultModel } from '../../../_core/models/_base.model';
import { environment } from '../../../../../environments/environment';
import { CustomerAppAddNumberStaffModel } from '../Model/customer-management.model';
import { map } from 'rxjs/operators';

import {
  AppListDTO,
  CustomerAppDTO,
  CustomerModel,
  CustomerModelDTO,
  CustomerAddDeletAppModel,
  CustomerAppStatusModel,
  CustomerAppGiaHanModel,
} from '../Model/customer-management.model';
import { finalize } from 'rxjs/operators';

const API_PRODUCTS_URL = environment.apiUrl + '/customer';

@Injectable({
  providedIn: 'root',
})
export class CustomerManagementService implements OnDestroy {
  private _customers$ = new BehaviorSubject<CustomerModelDTO[]>([]);
  private _errorMessage$ = new BehaviorSubject<string>('');
  private subscriptions: Subscription[] = [];
  private itemsSubject = new BehaviorSubject<any[]>([]);
  public items$ = this.itemsSubject.asObservable();
  public Visible: boolean = false;
  private _isLoading$ = new BehaviorSubject<boolean>(false);
  public isLoading$ = this._isLoading$.asObservable();

  get customers$(): Observable<CustomerModelDTO[]> {
    return this._customers$.asObservable();
  }

  get errorMessage$(): Observable<string> {
    return this._errorMessage$.asObservable();
  }

  constructor(private http: HttpClient, private httpUtils: HttpUtilsService) { }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sb) => sb.unsubscribe());
  }

  fetch(filter?: string, sorting?: any, paginator?: any): void {
    this._isLoading$.next(true);

    this.getListCustomer().subscribe({
      next: (res) => {
        this.Visible = res.visible; // <-- Gán giá trị visible từ API
        let data = [...res.data];

        if (filter) {
          const f = typeof filter === 'string' ? filter.toLowerCase() : '';
          if (f) {
            data = data.filter(x =>
              x.code?.toLowerCase().includes(f) ||
              x.companyName?.toLowerCase().includes(f)
            );
          }
        }
        if (sorting?.column && sorting?.direction) {
          const { column, direction } = sorting;
          data.sort((a: any, b: any) => {
            const valA = a[column];
            const valB = b[column];
            if (valA == null) return 1;
            if (valB == null) return -1;
            if (valA < valB) return direction === 'asc' ? -1 : 1;
            if (valA > valB) return direction === 'asc' ? 1 : -1;
            return 0;
          });
        }

        if (paginator) {
          const { page = 1, pageSize = 10 } = paginator;
          const start = (page - 1) * pageSize;
          const end = start + pageSize;
          const paginated = data.slice(start, end);
          paginator.total = data.length;
          this.itemsSubject.next(paginated);
        } else {
          this.itemsSubject.next(data);
        }

        this._isLoading$.next(false);
      },
      error: (err) => {
        console.error('❌ ERROR FROM API:', err);
        this.itemsSubject.next([]);
        this._isLoading$.next(false);
      },
    });
  }

  getListCustomer(): Observable<{ data: any[]; visible: boolean }> {
    return this.http.get<any>(`${API_PRODUCTS_URL}/GetAllCustomers`, {
      headers: this.httpUtils.getHTTPHeaders(),
    }).pipe(
      map(res => ({
        data: res.data || [],
        visible: res.visible ?? true
      }))
    );
  }

  //#region KEEP UNCHANGED
  getAppCodes(customerId: number): Observable<any> {
    return this.http.get<any>(`${API_PRODUCTS_URL}/AppCodes/${customerId}`, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  importCustomer(customer: CustomerModel): Observable<any> {
    return this.http.post<any>(`${API_PRODUCTS_URL}/Import`, customer, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  getListCustomerByIDs(ids: string[]): Observable<any> {
    return this.http.post<any>(`${API_PRODUCTS_URL}/ByIDs`, ids, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  getCustomer(customerId: number): Observable<any> {
    return this.http.get<any>(`${API_PRODUCTS_URL}/${customerId}`, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  getListCustomerRaw(): Observable<any[]> {
    return this.http.get<any>(`${API_PRODUCTS_URL}/List`, {
      headers: this.httpUtils.getHTTPHeaders(),
    }).pipe(
      map(res => res.data || [])
    );
  }

  setItems(data: any[]) {
    this.itemsSubject.next(data);
  }

  getListApp(): Observable<ResultModel<AppListDTO>> {
    return this.http.get<any>(`${API_PRODUCTS_URL}/Apps`, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  getAllCustomerSapHetHan(days: number): Observable<any> {
    return this.http.get<any>(`${API_PRODUCTS_URL}/SapHetHan?days=${days}`, {
      headers: this.httpUtils.getHTTPHeaders(),
    }).pipe(
      map(res => ({ data: res.data || [] }))
    );
  }

  getAllCustomerHetHan(): Observable<any> {
    return this.http.get<any>(`${API_PRODUCTS_URL}/HetHan`, {
      headers: this.httpUtils.getHTTPHeaders(),
    }).pipe(
      map(res => ({ data: res.data || [] }))
    );
  }

  getDS_InfoAppByCustomerID(customerId: number): Observable<ResultModel<CustomerAppDTO>> {
    return this.http.get<any>(`${API_PRODUCTS_URL}/DS_InfoApp/${customerId}`, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  getNoteLock(customerId: number, appId: number): Observable<any> {
    return this.http.get<any>(
      `${API_PRODUCTS_URL}/NoteLock?customerId=${customerId}&appId=${appId}`,
      { headers: this.httpUtils.getHTTPHeaders() }
    );
  }

  getInfoAppByCustomerID(customerId: number): Observable<any> {
    return this.http.get<any>(`${API_PRODUCTS_URL}/InfoApp/${customerId}`, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  getListCurrentDBID(appIDs: number[]): Observable<any> {
    return this.http.post<any>(`${API_PRODUCTS_URL}/CurrentDB`, appIDs, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  createCustomer(item: CustomerModel): Observable<any> {
    return this.http.post<any>(`${API_PRODUCTS_URL}/Create`, item, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  createApp(item: CustomerModel, customerId: number): Observable<any> {
    return this.http.post<any>(`${API_PRODUCTS_URL}/CreateApp?customerId=${customerId}`, item, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  updateCustomerApps(item: CustomerAddDeletAppModel): Observable<any> {
    return this.http.post<any>(`${API_PRODUCTS_URL}/UpdateApps`, item, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  updateStatus(item: CustomerAppStatusModel): Observable<any> {
    return this.http.post<any>(`${API_PRODUCTS_URL}/UpdateStatus`, item, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  getPakageList(): Observable<any> {
    return this.http.get<any>(`${API_PRODUCTS_URL}/GetPakageListApp`, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  giaHan(item: CustomerAppGiaHanModel): Observable<any> {
    return this.http.post<any>(`${API_PRODUCTS_URL}/GiaHan`, item, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  updateCustomerAppAddNumberStaff(model: CustomerAppAddNumberStaffModel): Observable<any> {
    return this.http.post<any>(`${API_PRODUCTS_URL}/UpdateCustomerAppAddNumberStaff`, model, {
      headers: this.httpUtils.getHTTPHeaders(),
    });
  }

  getListAppFromJeeAccount(customerID: number): Observable<ResultModel<CustomerAppDTO>> {
    return this.http.get<ResultModel<CustomerAppDTO>>(
      `${API_PRODUCTS_URL}/GetListAppFromJeeAccount/${customerID}`,
      { headers: this.httpUtils.getHTTPHeaders() }
    );
  }
  //#endregion
}
