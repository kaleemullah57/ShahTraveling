import { CommonModule } from '@angular/common';

import {
  Component,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges
} from '@angular/core';

import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import {
  Subject,
  takeUntil
} from 'rxjs';

import {
  Button
} from '../../components/button/button';

import {
  AuthService
} from '../../../Core/Services/auth.service/auth.service';

import { EventEmitter, Output } from '@angular/core';
@Component({
  selector: 'app-header',
  standalone: true,

  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    Button
  ],

  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header  implements OnInit, OnDestroy, OnChanges {
@Input() dashboardMode = false;

@Output() menuClosed = new EventEmitter<void>();

  private readonly authService =    inject(AuthService);

  private readonly router =    inject(Router);


  private readonly destroy$ =    new Subject<void>();


  // ==========================================
  // STATE
  // ==========================================

  isLoggedIn = false;

  userType = 0;

  mobileMenuOpen = false;


  // ==========================================
  // INIT
  // ==========================================

  ngOnInit(): void {

    // Load current state immediately
    this.updateUser(
      this.authService.getCurrentUser()
    );


    // Listen for login/logout/user changes
    this.authService.user$
      .pipe(
        takeUntil(
          this.destroy$
        )
      )
      .subscribe(user => {

        this.updateUser(
          user
        );

      });

  }


  @Input() navbarOpen = false;

ngOnChanges(changes: SimpleChanges): void {
  if (changes['navbarOpen']) {
    this.mobileMenuOpen = this.navbarOpen;
  }
}
  // ==========================================
  // UPDATE USER
  // ==========================================

  private updateUser(
    user: any
  ): void {

    if (!user) {

      this.isLoggedIn = false;

      this.userType = 0;

      return;
    }


    this.isLoggedIn = true;


    this.userType =
      Number(
        user.userTypeId ?? 0
      );
  }


  // ==========================================
  // MOBILE MENU
  // ==========================================

  toggleMobileMenu(): void {

    this.mobileMenuOpen =
      !this.mobileMenuOpen;

  }


 closeMobileMenu(): void {
  this.mobileMenuOpen = false;
  this.menuClosed.emit();
}


  // ==========================================
  // LOGOUT
  // ==========================================

  logout(): void {

    this.authService.logout();


    this.closeMobileMenu();


    this.router.navigateByUrl(
      '/'
    );

  }


  // ==========================================
  // DESTROY
  // ==========================================

  ngOnDestroy(): void {

    this.destroy$.next();

    this.destroy$.complete();

  }

}