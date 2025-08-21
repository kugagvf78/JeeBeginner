import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { Subscription, Observable } from 'rxjs';
import { filter } from 'rxjs/operators';
import {
  LayoutService,
  DynamicAsideMenuService,
} from '../../../../_metronic/core';
import {
  MenuConfig,
} from '../../../../_metronic/core/models/menu-item.interface';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MenuItem } from '../../../../_metronic/core/models/menu-item.interface';

@Component({
  selector: 'app-aside-dynamic',
  templateUrl: './aside-dynamic.component.html',
  styleUrls: ['./aside-dynamic.component.scss'],
  standalone: true,
  imports: [RouterModule, FormsModule, ReactiveFormsModule, CommonModule],
})
export class AsideDynamicComponent implements OnInit, OnDestroy {
  menuConfig$!: Observable<MenuConfig>;
  menuConfigItems: MenuItem[] = [];
  subscriptions: Subscription[] = [];

  disableAsideSelfDisplay!: boolean;
  headerLogo!: string;
  brandSkin!: string;
  ulCSSClasses!: string;
  asideMenuCSSClasses!: string;
  asideMenuHTMLAttributes: any = {};
  asideMenuDropdown!: string;
  brandClasses!: string;
  asideClasses!: string;
  asideMenuScroll = 1;
  asideSelfMinimizeToggle = false;
  currentUrl!: string;

  constructor(
    private layout: LayoutService,
    private da_service: DynamicAsideMenuService,
    private router: Router,
    private menu: DynamicAsideMenuService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.menuConfig$ = this.menu.menuConfig$;
    this.menu.loadMenu();

    this.disableAsideSelfDisplay = this.layout.getProp('aside.self.display') === false;
    this.brandSkin = this.layout.getProp('brand.self.theme') || 'light';
    this.headerLogo = this.getLogo();
    this.ulCSSClasses = this.layout.getProp('aside_menu_nav') || '';
    this.asideMenuCSSClasses = this.layout.getStringCSSClasses('aside_menu') || '';
    this.asideMenuHTMLAttributes = this.layout.getHTMLAttributes('aside_menu') || {};
    this.asideMenuDropdown = this.layout.getProp('aside.menu.dropdown') ? '1' : '0';
    this.brandClasses = this.layout.getProp('brand') || '';
    this.asideSelfMinimizeToggle = this.layout.getProp('aside.self.minimize.toggle') || false;
    this.asideMenuScroll = this.layout.getProp('aside.menu.scroll') ? 1 : 0;

    this.currentUrl = this.router.url.split(/[?#]/)[0];
    const routerSubscr = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.currentUrl = event.url;
        this.cdr.detectChanges();
      });
    this.subscriptions.push(routerSubscr);

    const menuSubscr = this.menu.menuConfig$.subscribe((config) => {
      this.menuConfigItems = config.items;
      config.items.forEach((item) => this.initMenuState(item));
      this.cdr.detectChanges();
    });
    this.subscriptions.push(menuSubscr);

    const closeOnNavigate = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.keepActiveMenuOpen(this.menuConfigItems, this.currentUrl);
        this.cdr.detectChanges();
      });

    this.subscriptions.push(closeOnNavigate);
  }

  private getLogo() {
    return './assets/media/logos/logo.png';
  }

  GoError500() {
    this.da_service.Test500();
  }

  isMenuItemActive(path?: string): boolean {
    if (!path) return false;
    return this.currentUrl === path; // chỉ active nếu trùng hoàn toàn
  }

  capitalizeFirst(text: string): string {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }

  toggleMenu(item: MenuItem, menuList?: MenuItem[]): void {
    const list = menuList || this.menuConfigItems;

    // Đóng tất cả menu khác cùng cấp
    list.forEach((menuItem: MenuItem) => {
      if (menuItem !== item) {
        menuItem.isOpen = false;
      }
    });

    if (item.submenu?.length) {
      item.isOpen = !item.isOpen;

    } else {
      this.closeAllMenus(this.menuConfigItems);
    }
  }

  private keepActiveMenuOpen(list: MenuItem[], url: string): void {
    list.forEach(item => {
      item.isOpen = item.page ? url.includes(item.page) : false;
      if (item.submenu?.length) {
        this.keepActiveMenuOpen(item.submenu, url);
        if (item.submenu.some(sub => sub.isOpen)) {
          item.isOpen = true;
        }
      }
    });
  }

  private closeAllSubmenus(submenus: MenuItem[]): void {
    submenus.forEach((sub) => {
      sub.isOpen = false;
      if (sub.submenu?.length) {
        this.closeAllSubmenus(sub.submenu);
      }
    });
  }

  private initMenuState(item: MenuItem): void {
    if (item.submenu && item.submenu.length > 0) {
      item.isOpen = false;
      item.submenu.forEach((sub: MenuItem) => this.initMenuState(sub));
    }
  }

  private closeAllMenus(list: MenuItem[]): void {
    list.forEach((item) => {
      item.isOpen = false;
      if (item.submenu?.length) {
        this.closeAllMenus(item.submenu);
      }
    });
  }

  ngOnDestroy() {
    this.subscriptions.forEach((sb) => sb.unsubscribe());
  }
}
