import { Routes } from '@angular/router';
import { AccountManagementComponent } from './account-management.component';
import { AccountManagementListComponent } from './account-management-list/account-management-list.component';
import { AccountManagementEditDialogComponent } from './account-management-edit-dialog/account-management-edit-dialog.component';

export const accountManagementRoutes: Routes = [
  {
    path: '',
    component: AccountManagementComponent,
    children: [
      { path: '', component: AccountManagementListComponent },
    ]
  }
];
