import { Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-restpassword',
  styleUrl: './restpassword.component.css',
  templateUrl: './restpassword.component.html',
})
export class RestpasswordComponent {
  message = signal('');
  step = signal<'email' | 'reset'>('email');

  // قائمة تجريبية
  private registeredEmails = ['test@example.com'];

  forgetPasswordfrom = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
  });

  forgetPassword(): void {
    if (this.forgetPasswordfrom.invalid) {
      this.forgetPasswordfrom.markAllAsTouched();
      return;
    }

    const email = this.forgetPasswordfrom.getRawValue().email
      ?.trim()
      .toLowerCase();

    const emailExists = this.registeredEmails.includes(email ?? '');

    if (emailExists) {
      this.message.set('');
      this.step.set('reset');
    } else {
      this.message.set('الإيميل ده مش موجود في قائمة حسابات التجربة.');
    }
  }

  resetPasswordForm = new FormGroup({
  newPassword: new FormControl('', [
    Validators.required,
    Validators.minLength(8),
  ]),
  confirmPassword: new FormControl('', [Validators.required]),
});

resetPassword(): void {
  if (this.resetPasswordForm.invalid) {
    this.resetPasswordForm.markAllAsTouched();
    return;
  }

  const { newPassword, confirmPassword } =
    this.resetPasswordForm.getRawValue();

  if (newPassword !== confirmPassword) {
    this.message.set('Passwords do not match.');
    return;
  }

  this.message.set('Password reset successfully.');
}
}
