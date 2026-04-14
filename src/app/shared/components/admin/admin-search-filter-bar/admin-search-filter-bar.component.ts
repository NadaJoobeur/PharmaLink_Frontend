import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, Search } from 'lucide-angular';

import { SelectableFilterOption } from '../../../../../core/admin/models/admin-ui.model';

@Component({
  selector: 'app-admin-search-filter-bar',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './admin-search-filter-bar.component.html',
  styleUrl: './admin-search-filter-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminSearchFilterBarComponent {
  readonly searchIcon = Search;

  readonly placeholder = input.required<string>();
  readonly searchValue = input<string>('');
  readonly selectedFilter = input.required<string>();
  readonly filters = input.required<ReadonlyArray<SelectableFilterOption<string>>>();

  readonly searchChange = output<string>();
  readonly filterChange = output<string>();

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.searchChange.emit(target?.value ?? '');
  }
}