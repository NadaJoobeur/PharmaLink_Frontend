import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.scss'
})
export class LoginFormComponent {
  loginForm: FormGroup;
  showPassword = false;
  loading = false;
  error: string | null = null;

  constructor(private fb: FormBuilder) {

    this.loginForm = this.fb.group({
      email: [''],
      password: [''],
      rememberMe: [false]
    });

  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {

    if (this.loginForm.invalid) return;

    console.log(this.loginForm.value);

  }
}


