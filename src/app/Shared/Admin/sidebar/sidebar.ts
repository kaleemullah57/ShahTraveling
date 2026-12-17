import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../Core/Services/auth.service/auth.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone:true,
  imports: [CommonModule,RouterLink,RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar  implements OnInit{
 private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private destroy$ = new Subject<void>();
  private readonly cdr = inject(ChangeDetectorRef);
  @Output() menuToggle = new EventEmitter<void>();


  @Input()
  isOpen: boolean = true;

  @Output()
  closeMenu = new EventEmitter<void>();

    userName = '';
  userType = '';

  ngOnInit(): void {
    this.authService.userName$
      .pipe(takeUntil(this.destroy$))
      .subscribe((name: string) => {
  
        this.userName = name || 'Admin';
  
        this.cdr.detectChanges();
  
      });
    }

  closeSidebar(): void {
    this.closeMenu.emit();
  }


  // =========================================
  // MENU CLICK
  // =========================================

  onMenuClick(): void {

    // Close sidebar only on mobile
    if (window.innerWidth <= 768) {

      this.closeSidebar();

    }

  }






toggleSidebar(): void {
  this.isOpen = !this.isOpen;
}
}
