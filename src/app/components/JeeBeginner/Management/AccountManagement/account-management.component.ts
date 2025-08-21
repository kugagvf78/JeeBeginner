import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-account-management',
  templateUrl: './account-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterModule
  ],
})
export class AccountManagementComponent implements OnInit {
  constructor() { }

  ngOnInit(): void { }
}
