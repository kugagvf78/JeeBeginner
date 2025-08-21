import { Pakage } from './../Model/customer-management.model';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Injectable, OnDestroy } from '@angular/core';

import { HttpUtilsService } from '../../../_core/utils/http-utils.service';
import { ResultModel } from '../../../_core/models/_base.model';
import { environment } from '../../../../../environments/environment';
import {
  AppListDTO,
  CustomerAppAddNumberStaffModel,
  CustomerAppDTO,
  CustomerModel,
} from '../Model/customer-management.model';

const API_PRODUCTS_URL = environment.apiUrl + '/customer';

@Injectable()
export class CustomerAppListService implements OnDestroy {

  constructor(
    private http: HttpClient,
    private httpUtils: HttpUtilsService
  ) {}

  ngOnDestroy(): void {
    // Nếu cần unsubscribe observable thì thêm logic tại đây
  }

  public getListApp(): Observable<ResultModel<AppListDTO>> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    const url = API_PRODUCTS_URL + `/Apps`;
    return this.http.get<ResultModel<AppListDTO>>(url, { headers: httpHeaders });
  }

  public getPakageList(): Observable<Pakage[]> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    const url = API_PRODUCTS_URL + `/GetPakageListApp`;
    return this.http.get<Pakage[]>(url, { headers: httpHeaders });
  }

  public getListAppFromCustomer(CustomerID: number): Observable<ResultModel<CustomerAppDTO>> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    const url = `${API_PRODUCTS_URL}/InfoApp/${CustomerID}`;
    return this.http.get<ResultModel<CustomerAppDTO>>(url, { headers: httpHeaders });
  }

  createCustomer(item: CustomerModel): Observable<any> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    const url = API_PRODUCTS_URL + '/Create';
    return this.http.post<any>(url, item, { headers: httpHeaders });
  }

  updateCustomerAppAddNumberStaff(item: CustomerAppAddNumberStaffModel): Observable<any> {
    const httpHeaders = this.httpUtils.getHTTPHeaders();
    const url = API_PRODUCTS_URL + '/UpdateApps';
    return this.http.post<any>(url, item, { headers: httpHeaders });
  }
}
