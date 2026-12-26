import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-contact-us',
  styleUrl: './contact-us.component.css',
  templateUrl: './contact-us.component.html',
})
export class ContactUsComponent {
  formMessage = signal('');

  contactForm = new FormGroup({
    fullName: new FormControl('', [Validators.required, Validators.minLength(2)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    subject: new FormControl('', [Validators.required]),
    message: new FormControl('', [Validators.required, Validators.minLength(10)]),
  });

  submitContactForm(): void {
    this.formMessage.set('');

    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.formMessage.set('Your message form is ready. Message sending is not connected yet.');
  }
}
