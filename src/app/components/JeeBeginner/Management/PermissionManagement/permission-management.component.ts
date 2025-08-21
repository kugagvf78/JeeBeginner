import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-account-management',
  templateUrl: './permission-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterModule
  ],
})
export class PermissionManagementComponent implements OnInit {
  constructor() { }

  ngOnInit(): void { }
}
