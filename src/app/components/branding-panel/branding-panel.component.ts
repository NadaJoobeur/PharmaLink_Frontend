import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-branding-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './branding-panel.component.html',
  styleUrl: './branding-panel.component.scss'
})
export class BrandingPanelComponent {
  @Input() iconType: 'capsule' | 'pill' = 'capsule';

}
