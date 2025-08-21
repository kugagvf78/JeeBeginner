// account-permit.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError, finalize } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { PermissionDTO, PermitSets, UpdateAccountPermitDTO } from './account-permit.model';

type ApiResponse<T> = { data: T; visible?: boolean };

@Injectable({ providedIn: 'root' })
export class AccountPermitService {
    private baseUrl = `${environment.apiUrl}/accountpermit`;

    isLoading$ = new BehaviorSubject<boolean>(false);
    Visible = false;

    constructor(private http: HttpClient) { }

    getAllPermissions(): Observable<PermissionDTO[]> {
        return this.http.get<ApiResponse<PermissionDTO[]>>(`${this.baseUrl}/all`).pipe(
            tap(res => { if (typeof res?.visible === 'boolean') this.Visible = res.visible; }),
            map(res => Array.isArray(res?.data) ? res.data : []),
            catchError(() => of([]))
        );
    }

    // ← BE trả { direct, effective, directEdit, effectiveEdit }
    getPermitSets(userGuid: string): Observable<PermitSets> {
        return this.http
            .get<ApiResponse<PermitSets>>(`${this.baseUrl}/${encodeURIComponent(userGuid)}/sets`)
            .pipe(
                map(res => res?.data ?? { direct: [], effective: [], directEdit: {}, effectiveEdit: {} })
            );
    }

    updateUserPermissions(userGuid: string, body: any) {
        this.isLoading$.next(true);
        return this.http
            .post(`${this.baseUrl}/${encodeURIComponent(userGuid)}/update`, body)
            .pipe(finalize(() => this.isLoading$.next(false)));
    }
}
