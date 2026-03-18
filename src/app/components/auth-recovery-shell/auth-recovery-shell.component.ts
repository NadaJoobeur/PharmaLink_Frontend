import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BrandingPanelComponent } from '../branding-panel/branding-panel.component';

@Component({
  selector: 'app-auth-recovery-shell',
  standalone: true,
  imports: [CommonModule, BrandingPanelComponent],
  templateUrl: './auth-recovery-shell.component.html',
  styleUrl: './auth-recovery-shell.component.scss',
})
export class AuthRecoveryShellComponent {}
