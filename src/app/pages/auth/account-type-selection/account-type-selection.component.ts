import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {AccessCardsComponent} from "../../../components/access-cards/access-cards.component";
import {AuthHeaderComponent} from "../../../components/auth-header/auth-header.component";
import {RouterLink} from "@angular/router";
@Component({
  selector: 'app-account-type-selection',
  standalone: true,
  imports: [AccessCardsComponent, CommonModule,AuthHeaderComponent, RouterLink],
  templateUrl: './account-type-selection.component.html',
  styleUrl: './account-type-selection.component.scss'
})
export class AccountTypeSelectionComponent {

}
