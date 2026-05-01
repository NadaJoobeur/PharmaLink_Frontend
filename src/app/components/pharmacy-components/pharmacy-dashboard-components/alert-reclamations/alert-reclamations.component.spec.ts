import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlertReclamationsComponent } from './alert-reclamations.component';

describe('AlertReclamationsComponent', () => {
  let component: AlertReclamationsComponent;
  let fixture: ComponentFixture<AlertReclamationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlertReclamationsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlertReclamationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
