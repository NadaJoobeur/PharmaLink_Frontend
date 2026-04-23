import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/services/auth.service';
import { BrandingPanelComponent } from '../../../components/branding-panel/branding-panel.component';
import * as QRCode from 'qrcode';

@Component({
  selector: 'app-setup-totp',
  standalone: true,
  imports: [CommonModule, BrandingPanelComponent, RouterLink],
  templateUrl: './setup-totp.component.html',
  styleUrl: './setup-totp.component.scss'
})
export class SetupTotpComponent implements OnInit {

  // Ici on stocke l'image générée localement à partir de otpauthUrl
  qrCodeImageUrl: string = '';
  totpSecret: string = '';
  isLoading: boolean = true;
  error: string = '';
  copied: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const tempToken = localStorage.getItem('tempToken');

    if (!tempToken) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.authService.getQrCode(tempToken).subscribe({
      next: async (response) => {
        try {
          // Génération locale du QR à partir de l'otpauthUrl
          this.qrCodeImageUrl = await QRCode.toDataURL(response.otpauthUrl, {
            width: 220,
            margin: 1,
            color: {
              dark: '#0B8C8B',
              light: '#FFFFFF'
            }
          });

          this.totpSecret = response.totpSecret;
          this.isLoading = false;
        } catch {
          this.error = 'Impossible de générer le QR code.';
          this.isLoading = false;
        }
      },
      error: () => {
        this.error = 'Session expirée. Veuillez vous reconnecter.';
        this.isLoading = false;
      }
    });
  }

  // On garde tempToken pour la vérification TOTP
  onConfirm(): void {
    // Navigate to login, which will show the TOTP form since tempToken is in localStorage
    this.router.navigate(['/auth/login-otp']);
  }

  copySecret(): void {
    navigator.clipboard.writeText(this.totpSecret).then(() => {
      this.copied = true;
      setTimeout(() => this.copied = false, 2000);
    });
  }
}