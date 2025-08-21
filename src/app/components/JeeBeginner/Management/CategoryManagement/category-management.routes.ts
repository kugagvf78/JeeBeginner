import { Routes } from '@angular/router';
import { CategoryManagementComponent } from './category-management.component';
import { ItemTypeListComponent } from './ItemTypes/item-type-list/item-type-list.component';
import { ItemTypeEditPageComponent } from './ItemTypes/item-type-edit-page/item-type-edit-page.component';
import { ItemListComponent } from './Item/item-list/item-list.component';
import { ItemEditPageComponent } from './Item/item-edit-page/item-edit-page.component';
import { UnitListComponent } from './Unit/unit-list/unit-list.component';
import { UnitEditDialogComponent } from './Unit/unit-edit-dialog/unit-edit-dialog.component';
import { BrandListComponent } from './Brand/brand-list/brand-list.component';
import { BrandEditDialogComponent } from './Brand/brand-edit-dialog/brand-edit-dialog.component';
import { OriginEditDialogComponent } from './Origin/origin-edit-dialog/origin-edit-dialog.component';
import { OriginListComponent } from './Origin/origin-list/origin-list.component';
import { InsurancePartnerListComponent } from './InsurancePartner/insurance-partner-list/insurance-partner-list.component';
import { AssetTypeListComponent } from './AssetType/asset-type-list/asset-type-list.component';
import { AssetGroupListComponent } from './AssetGroup/asset-group-list/asset-group-list.component';
import { AssetChangeReasonListComponent } from './AssetChangeReason/asset-change-reason-list/asset-change-reason-list.component';

export const categoryManagementRoutes: Routes = [
  {
    path: '',
    component: CategoryManagementComponent,
    children: [
      { path: '', redirectTo: 'unit-list', pathMatch: 'full' },
      { path: 'item-type-list', component: ItemTypeListComponent },
      { path: 'item-type-edit/:guid', component: ItemTypeEditPageComponent },

      { path: 'item-list', component: ItemListComponent },
      { path: 'item-edit/:guid', component: ItemEditPageComponent },

      { path: 'unit-list', component: UnitListComponent },

      { path: 'brand-list', component: BrandListComponent },
      {
        path: 'brand/detail/:id',
        loadComponent: () =>
          import('../CategoryManagement/Brand/brand-detail/brand-detail.component').then(m => m.BrandDetailComponent),
      },

      { path: 'origin-list', component: OriginListComponent },
      {
        path: 'origin/detail/:id',
        loadComponent: () =>
          import('../CategoryManagement/Origin/origin-detail-page/origin-detail-page.component').then(m => m.OriginDetailPageComponent),
      },

      { path: 'insurance-partner-list', component: InsurancePartnerListComponent },

      { path: 'asset-type-list', component: AssetTypeListComponent },

      { path: 'asset-group-list', component: AssetGroupListComponent },

      { path: 'asset-change-reason-list', component: AssetChangeReasonListComponent },
    ]
  }
];
