import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { AccountManagementComponent } from './components/JeeBeginner/Management/AccountManagement/account-management.component';
import { accountManagementRoutes } from './components/JeeBeginner/Management/AccountManagement/account-management.routes';
import { customerManagementRoutes } from './components/JeeBeginner/Management/CustomerManagement/customer-management.routes';
import { PermissionGuard } from './guards/permission.guard';
import { generalRoutes } from './_metronic/partials/content/general/general.routes';
import { dropdownMenusRoutes } from './_metronic/partials/content/dropdown-menus/dropdown-menus.routes';
import { dashboardRoutes } from './_metronic/partials/content/dashboards/dashboards.routes';
import { coreRoutes } from './_metronic/core/core.routes';
import { extrasRoutes } from './_metronic/partials/layout/extras/extra.routes';
import { splashScreenRoutes } from './_metronic/partials/layout/splash-screen/splash-screen.routes';
import { crudTableRoutes } from './_metronic/shared/crud-table/crud-table.routes';
import { LayoutComponent } from './components/layouts/layout.component';
import { subheaderRoutes } from './_metronic/partials/layout/subheader/subheader.routes';
import { partnerManagementRoutes } from './components/JeeBeginner/Management/PartnerManagement/partner-management.routes';
import { categoryManagementRoutes } from './components/JeeBeginner/Management/CategoryManagement/category-management.routes';
import { permissionManagementRoutes } from './components/JeeBeginner/Management/PermissionManagement/permission-management.routes';
import { HomeComponent } from './components/layouts/components/home/home.component';
import { Error404Component } from './errors/error-404/error-404.component';
import { Error403Component } from './errors/error-403/error-403.component';
import { Error500Component } from './errors/error-500/error-500.component';
import { Error401Component } from './errors/error-401/error-401.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },

  { path: 'error/401', component: Error401Component },
  { path: 'error/403', component: Error403Component },
  { path: 'error/404', component: Error404Component },
  { path: 'error/500', component: Error500Component },
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'home',
        component: HomeComponent,
      },
      {
        path: 'account',
        children: accountManagementRoutes,
        canActivate: [PermissionGuard],
        data: { permitIds: [3403] }
      },
      {
        path: 'customer',
        children: customerManagementRoutes,
        canActivate: [PermissionGuard],
        data: { permitIds: [3400] }
      },
      {
        path: 'partner',
        children: partnerManagementRoutes,
        canActivate: [PermissionGuard],
        data: { permitIds: [3402] }
      },
      {
        path: 'category', children: categoryManagementRoutes,
        canActivate: [PermissionGuard],
        data: { permitIds: [3500, 3501] }
      },
      {
        path: 'permission', children: permissionManagementRoutes,
        canActivate: [PermissionGuard],
        data: { permitIds: [3600] }
      },




      {
        path: 'widgets',
        children: [
          {
            path: '',
            redirectTo: 'search',
            pathMatch: 'full',
          },
          {
            path: 'advance-tables/widget1',
            loadComponent: () =>
              import('./_metronic/partials/content/widgets/advance-tables/advance-tables-widget1/advance-tables-widget1.component').then(
                (m) => m.AdvanceTablesWidget1Component
              ),
          },
          {
            path: 'advance-tables/widget2',
            loadComponent: () =>
              import('./_metronic/partials/content/widgets/advance-tables/advance-tables-widget2/advance-tables-widget2.component').then(
                (m) => m.AdvanceTablesWidget2Component
              ),
          },
          {
            path: 'lists/widget3',
            loadComponent: () =>
              import('./_metronic/partials/content/widgets/lists/lists-widget3/lists-widget3.component').then(
                (m) => m.ListsWidget3Component
              ),
          },
          {
            path: 'search',
            loadComponent: () =>
              import('./_metronic/partials/layout/extras/dropdown-inner/search-dropdown-inner/search-dropdown-inner.component').then(
                (m) => m.SearchDropdownInnerComponent
              ),
          },
        ],
      },
      {
        path: 'general',
        children: generalRoutes,
      },
      {
        path: 'dropdown-menus',
        children: dropdownMenusRoutes,
      },
      {
        path: 'dashboards',
        children: dashboardRoutes,
      },
      {
        path: 'core',
        children: coreRoutes,
      },
      {
        path: 'extras',
        children: extrasRoutes,
      },
      {
        path: 'subheader',
        children: subheaderRoutes,
      },
      ...splashScreenRoutes,
      ...crudTableRoutes,
    ],
  },

  { path: '**', redirectTo: '/error/404', pathMatch: 'full' }
];