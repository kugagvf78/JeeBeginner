import { Routes } from '@angular/router';
import { PartnerManagementComponent } from './partner-management.component';
import { PartnerManagementListComponent } from './partner-management-list/partner-management-list.component';
import { PartnerManagementEditDialogComponent } from './partner-management-edit-dialog/partner-management-edit-dialog.component';
import { PartnerManagementStatusDialogComponent } from './partner-management-status-dialog/partner-management-status-dialog.component';

export const partnerManagementRoutes: Routes = [
  {
    path: '',
    component: PartnerManagementComponent,
    children: [
      { path: '', component: PartnerManagementListComponent },
    ]
  }
];
