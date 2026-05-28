import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronLeft,
  Eye,
  EyeOff,
  Lock,
  LucideAngularModule,
  ShieldCheck
} from 'lucide-angular';

import { EditPersonalInfoFacade } from '../edit-personal-info/edit-personal-info.facade';
import { EditPersonalInfoFieldComponent } from '../edit-personal-info/components/edit-personal-info-field.component';
import { EditPersonalInfoInputWrapperComponent } from '../edit-personal-info/components/edit-personal-info-input-wrapper.component';
import { EditPersonalInfoSectionHeaderComponent } from '../edit-personal-info/components/edit-personal-info-section-header.component';
import { PushNotificationPreferenceCardComponent } from '../../../../shared/components/push-notification-preference-card/push-notification-preference-card.component';

@Component({
  selector: 'app-patient-account-security-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LucideAngularModule,
    EditPersonalInfoSectionHeaderComponent,
    EditPersonalInfoFieldComponent,
    EditPersonalInfoInputWrapperComponent,
    PushNotificationPreferenceCardComponent,
  ],
  providers: [EditPersonalInfoFacade],
  templateUrl: './patient-account-security-page.component.html',
  styleUrl: './patient-account-security-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientAccountSecurityPageComponent implements OnInit {
  protected readonly facade = inject(EditPersonalInfoFacade);

  protected readonly chevronLeftIcon = ChevronLeft;
  protected readonly shieldCheckIcon = ShieldCheck;
  protected readonly lockIcon = Lock;
  protected readonly eyeIcon = Eye;
  protected readonly eyeOffIcon = EyeOff;
  protected readonly alertCircleIcon = AlertCircle;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly bellIcon = Bell;

  ngOnInit(): void {
    this.facade.resetPasswordSection();
  }
}
