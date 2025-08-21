import { Routes } from '@angular/router';
import { CustomerManagementComponent } from './customer-management.component';
import { CustomerManagementListComponent } from './customer-management-list/customer-management-list.component';
import { CustomerThongTinListComponent } from './customer-thong-tin-list/customer-thong-tin-list.component';

export const customerManagementRoutes: Routes = [
  {
    path: '',
    component: CustomerManagementComponent,
    children: [
      { path: '', component: CustomerManagementListComponent },
      { path: 'info/:id', component: CustomerThongTinListComponent }
    ]
  }
];
