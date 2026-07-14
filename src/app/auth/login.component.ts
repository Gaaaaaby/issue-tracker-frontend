import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page shell">
      <h1>Inicio de sesión</h1>
      <form [formGroup]="loginForm" (ngSubmit)="submit()">
        <label>
          Usuario
          <input formControlName="username" />
        </label>
        <label>
          Contraseña
          <input type="password" formControlName="password" />
        </label>
        <button type="submit" [disabled]="loginForm.invalid">Entrar</button>
      </form>
      <p class="error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </div>
  `,
  styles: [
    ".shell { max-width: 520px; margin: 96px auto 0; padding: 24px; background: #fff; border-radius: 12px; box-shadow: 0 16px 32px rgba(0,0,0,.08); }",
    "label { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; font-weight: 600; }",
    "input { padding: 10px 12px; border: 1px solid #ccc; border-radius: 8px; width: 100%; }",
    "button { padding: 12px 18px; border: none; border-radius: 8px; background: #1976d2; color: white; cursor: pointer; }",
    "button:disabled { opacity: .6; cursor: not-allowed; }",
    ".error { color: #b00020; margin-top: 12px; }",
  ]
})
export class LoginComponent {
  errorMessage = '';
  loginForm = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  submit(): void {
    if (this.loginForm.invalid) {
      return;
    }

    const username = this.loginForm.value.username ?? '';
    const password = this.loginForm.value.password ?? '';
    this.auth.login(username, password).subscribe({
      next: () => this.router.navigate(['/issues']),
      error: () => (this.errorMessage = 'Usuario o contraseña incorrectos'),
    });
  }
}
