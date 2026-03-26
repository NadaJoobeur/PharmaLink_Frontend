import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, User, Building2, ArrowRight } from 'lucide-angular';

@Component({
  selector: 'app-access-cards',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './access-cards.component.html',
  styleUrl: './access-cards.component.scss'
})
export class AccessCardsComponent {

  readonly userIcon = User;
  readonly buildingIcon = Building2;
  readonly arrowIcon = ArrowRight;

}
