import { Routes } from '@angular/router';
import { PermissionManagementComponent } from './permission-management.component';
import { AccountPermitComponent } from './AccountPermit/account-permit.component';
import { PermissionListComponent } from './Permission/permission-list/permission-list.component';
import { GroupListComponent } from './Group/group-list/group-list.component';
import { GroupAccountPageComponent } from './Group/group-account/group-account-page/group-account-page.component';
import { GroupPermitPageComponent } from './Group/group-permit/group-permit-page/group-permit.component';
export const permissionManagementRoutes: Routes = [
    {
        path: '',
        component: PermissionManagementComponent,
        children: [
            { path: '', redirectTo: 'account-permit', pathMatch: 'full' },
            { path: 'account-permit', component: AccountPermitComponent },
            {
                path: 'account-permit/:userId',
                component: AccountPermitComponent,
            },
            { path: 'permission', component: PermissionListComponent },
            { path: 'group', component: GroupListComponent },
            {
                path: 'group-permit/:id',
                component: GroupPermitPageComponent,
            },
            {
                path: 'group-account/:id',
                component: GroupAccountPageComponent,
            },
        ]
    }
];
