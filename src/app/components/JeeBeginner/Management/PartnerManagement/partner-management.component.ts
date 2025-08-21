import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-partner-management',
  templateUrl: './partner-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterModule]
})
export class PartnerManagementComponent implements OnInit {
  constructor() { }

  ngOnInit(): void { }
}
