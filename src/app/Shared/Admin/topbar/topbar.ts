import {
  Component,
  EventEmitter,
  inject,
  Output,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { Router, RouterLink } from '@angular/router';

import { Subject, takeUntil } from 'rxjs';

import { AuthService } from '../../../Core/Services/auth.service/auth.service';
import { Button } from '../../components/button/button';


@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss'
})
export class Topbar implements OnInit, OnDestroy {

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private destroy$ = new Subject<void>();
  private readonly cdr = inject(ChangeDetectorRef);
  @Output() menuToggle = new EventEmitter<void>();

  profileOpen = false;
  notificationOpen = false;

  userName = '';
  userType = '';

ngOnInit(): void {

  console.log('Topbar initialized');

  console.log('Login status:', this.authService.isLoggedIn());

  this.authService.userName$
    .pipe(takeUntil(this.destroy$))
    .subscribe((name: string) => {

      console.log('Topbar username received:', name);

      this.userName = name || 'Admin';

      this.cdr.detectChanges();

    });

}

  ngOnDestroy(): void {

    this.destroy$.next();
    this.destroy$.complete();

  }

  toggleMenu(): void {
    this.menuToggle.emit();
  }

  toggleProfile(): void {
    this.profileOpen = !this.profileOpen;
    this.notificationOpen = false;
  }

  toggleNotifications(): void {
    this.notificationOpen = !this.notificationOpen;
    this.profileOpen = false;
  }

  goToDashboard(): void {
    this.profileOpen = false;
    this.router.navigate(['/AdminDashboard']);
  }

  logout(): void {

    this.profileOpen = false;

    this.authService.logout();

    this.router.navigate(['/']);

  }

}