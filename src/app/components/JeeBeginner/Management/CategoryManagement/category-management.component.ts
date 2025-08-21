import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-category-management',
  templateUrl: './category-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterModule
  ],
})
export class CategoryManagementComponent implements OnInit {
  constructor() { }

  ngOnInit(): void { }
}
