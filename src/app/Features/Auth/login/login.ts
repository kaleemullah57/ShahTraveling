import { ChangeDetectorRef, Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { AuthService } from '../../../Core/Services/auth.service/auth.service';
import { NotificationService } from '../../../Core/Services/Notification Services/notification-service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly notification = inject(NotificationService);
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);

  loading = false;
  errorMessage = '';

  loginForm = this.fb.group({

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    password: [
      '',
      [
        Validators.required
      ]
    ]

  });


  login(): void {

    if (this.loading) {
      return;
    }

    if (this.loginForm.invalid) {

      this.loginForm.markAllAsTouched();

      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const request = {

      email: this.loginForm.value.email!,
      password: this.loginForm.value.password!

    };


    this.authService.login(request)
      .subscribe({

        next: (response) => {
          this.loading = false;


          if (response.statusCode === 200) {
            this.authService.saveLogin(
              response.data
            );
            const returnUrl =
              this.route.snapshot
                .queryParamMap
                .get('returnUrl');

            if (returnUrl) {

              this.router
                .navigateByUrl(returnUrl)
                .then(success => {

                })
                .catch(error => {

                  console.error(
                    'NAVIGATION ERROR:',
                    error
                  );

                });

            }
            else {

              this.redirectUser(
                response.data.userTypeId
              );

            }

          }
          else {

            this.loading = false;

            this.errorMessage =
              response.message || 'Login failed.';

            this.notification.error(this.errorMessage);

            this.loginForm.enable();
          }

        },


        error: (error) => {
          this.loading = false;

          const message =
            error?.error?.message ||
            error?.error?.Message ||
            'Email or Password Incorrect';

          this.errorMessage = message;

          this.notification.error(message);

          this.loginForm.enable();
          this.cdr.detectChanges();
        }

      });
  }


  private redirectUser(
    userTypeId: number
  ): void {
    switch (Number(userTypeId)) {

      case 1:

        this.router.navigateByUrl(
          '/SuperAdminDashboard'
        );

        break;


      case 2:

        this.router.navigateByUrl(
          '/AdminDashboard'
        );

        break;


      case 3:
        this.router.navigateByUrl('/SharedTickets');
        break;

      default:
        this.errorMessage = 'Invalid user type.';
        this.authService.logout();
        this.router.navigateByUrl('/login');
        break;
    }

  }

}