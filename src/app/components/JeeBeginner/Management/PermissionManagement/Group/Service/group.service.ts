import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { finalize, map, catchError } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../../environments/environment';
import { GroupDTO, GroupModel } from '../Model/group.model';
import { AccountDTO } from '../../../AccountManagement/Model/account-management.model';
import { PermissionDTO } from '../../Permission/Model/permission.model';

type GetAllGroupsResponse = {
    data: GroupDTO[];
    visible: boolean;
};

interface GetAllAccountsResponse<T> {
    data: AccountDTO[];
    visible: boolean;
}

interface GetAllPermitsResponse<T> {
    data: PermissionDTO[];
    visible: boolean;
}

@Injectable({ providedIn: 'root' })
export class GroupService {
    private baseUrl = `${environment.apiUrl}/group`;

    isLoading$ = new BehaviorSubject<boolean>(false);
    private _groups$ = new BehaviorSubject<GroupDTO[]>([]);
    groups$: Observable<GroupDTO[]> = this._groups$.asObservable();

    public visible: boolean = false;

    constructor(private http: HttpClient) { }

    getAll(): Observable<GroupDTO[]> {
        this.isLoading$.next(true);
        return this.http.get<GetAllGroupsResponse>(`${this.baseUrl}/getAll`).pipe(
            map(res => {
                const validatedData = Array.isArray(res.data) ? res.data : [];
                this._groups$.next(validatedData);
                this.visible = !!res.visible;
                return validatedData;
            }),
            catchError(error => {
                console.error('Error fetching groups:', error);
                this._groups$.next([]);
                this.visible = false;
                return throwError(() => new Error('Failed to fetch groups'));
            }),
            finalize(() => this.isLoading$.next(false))
        );
    }

    getById(id: number): Observable<GroupDTO> {
        return this.http.get<GroupDTO>(`${this.baseUrl}/${id}`).pipe(
            map(item => ({
                id_group: item.id_group ?? 0,
                groupName: item.groupName ?? '',
                dateCreated: item.dateCreated ?? '',
                isAdmin: item.isAdmin ?? false,
                accounts: Array.isArray(item.accounts)
                    ? item.accounts.map(acc => ({
                        id_group: acc.id_group ?? 0,
                        rowID: acc.rowID ?? 0, // hoặc acc.rowId nếu API trả về rowId
                        username: acc.username ?? '',
                        fullname: acc.fullname ?? '' // hoặc acc.fullName nếu API trả về fullName
                    }))
                    : [],
                permits: Array.isArray(item.permits) ? item.permits : [],
                accountCount: item.accountCount ?? 0,
                permitCount: item.permitCount ?? 0,
            })),
            catchError((error) => {
                console.error(`Error fetching group with id ${id}:`, error);
                return throwError(() => new Error(`Failed to fetch group with id ${id}`));
            })
        );
    }

    create(model: GroupModel): Observable<any> {
        return this.http.post(`${this.baseUrl}/create`, model).pipe(
            catchError((error) => {
                console.error('Error creating group:', error);
                return throwError(() => new Error('Failed to create group'));
            })
        );
    }

    update(id: number, model: GroupModel): Observable<any> {
        return this.http.put(`${this.baseUrl}/${id}/update`, model).pipe(
            catchError((error) => {
                console.error(`Error updating group with id ${id}:`, error);
                return throwError(() => new Error(`Failed to update group with id ${id}`));
            })
        );
    }

    delete(id: number): Observable<any> {
        return this.http.delete(`${this.baseUrl}/${id}`, { responseType: 'text' }).pipe(
            catchError((error) => {
                console.error(`Error deleting group with id ${id}:`, error);
                return throwError(() => new Error('Failed to delete group'));
            })
        );
    }

    getAccountsByGroup(groupId: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/${groupId}/accounts`);
    }

    getPermitsByGroup(groupId: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/${groupId}/permits`);
    }

    getAllAccounts(): Observable<GetAllAccountsResponse<AccountDTO[]>> {
        return this.http.get<GetAllAccountsResponse<AccountDTO[]>>(`${environment.apiUrl}/account/getAll`);
    }

    getAllPermits(): Observable<GetAllPermitsResponse<[PermissionDTO]>> {
        return this.http.get<GetAllPermitsResponse<PermissionDTO[]>>(`${environment.apiUrl}/permission/getAll`);
    }

    addAccountToGroup(groupId: number, username: string): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/${groupId}/accounts`, { username });
    }

    removeAccountFromGroup(groupId: number, username: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${groupId}/accounts/${username}`);
    }

    addPermitToGroup(groupId: number, permitId: number, edit: boolean): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/${groupId}/permits`, { permitId, edit });
    }

    updatePermitInGroup(groupId: number, permitId: number, edit: boolean): Observable<void> {
        return this.http.put<void>(`${this.baseUrl}/${groupId}/permits/${permitId}`, { edit });
    }

    removePermitFromGroup(groupId: number, permitId: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${groupId}/permits/${permitId}`);
    }
}
