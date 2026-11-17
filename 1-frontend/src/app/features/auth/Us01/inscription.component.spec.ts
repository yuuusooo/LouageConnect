import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InscriptionComponent } from './inscription.component';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

describe('InscriptionComponent', () => {
  let fixture: ComponentFixture<InscriptionComponent>;
  let component: InscriptionComponent;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [InscriptionComponent], providers: [provideRouter([])] });
    fixture = TestBed.createComponent(InscriptionComponent);
    component = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('n’affiche pas la section « Votre trajet » pour un passager', () => {
    component.form.controls.role.setValue('passenger');
    fixture.detectChanges();
    expect(el.textContent).not.toContain('Votre trajet');
  });

  it('affiche la section « Votre trajet » pour un chauffeur', () => {
    component.form.controls.role.setValue('driver');
    fixture.detectChanges();
    expect(el.textContent).toContain('Votre trajet');
  });

  it('affiche les erreurs d’un formulaire vide après l’envoi', () => {
    component.submit();
    fixture.detectChanges();
    const text = el.textContent ?? '';
    expect(text).toContain('Choisissez votre rôle.');
    expect(text).toContain('Renseignez ce champ.');
  });

  it('exige 8 caractères pour le mot de passe', () => {
    component.form.controls.password.setValue('court');
    component.submit();
    expect(component.passwordError()).toBe('Le mot de passe doit contenir au moins 8 caractères.');
  });

  it('exige station et destination pour un chauffeur', () => {
    component.form.patchValue({ role: 'driver', fullName: 'Walid', email: 'w@exemple.tn', password: 'motdepasse1' });
    component.submit();
    expect(component.stationError()).toBe('Choisissez votre station de départ.');
    expect(component.destinationError()).toBe('Choisissez votre destination.');
  });

  it('lie la destination à la station et la réinitialise quand la station change', () => {
    component.form.controls.role.setValue('driver');
    const { stationId, destinationId } = component.form.controls;
    expect(destinationId.disabled).toBe(true);

    stationId.setValue(1);
    expect(destinationId.enabled).toBe(true);
    expect(component.destinations().map(d => d.name)).toEqual(['Bizerte', 'Béja', 'Jendouba', 'Le Kef', 'Tabarka']);

    destinationId.setValue(2);
    stationId.setValue(2);
    expect(destinationId.value).toBeNull();
    expect(component.destinations().map(d => d.name)).toContain('Nabeul');
  });

  it('affiche l’erreur d’un e-mail déjà utilisé', async () => {
    component.form.patchValue({ role: 'passenger', fullName: 'Amine', email: 'passager@test.tn', password: 'motdepasse1' });
    component.submit();
    await wait(450);
    fixture.detectChanges();
    expect(el.querySelector('lc-alert')?.textContent).toContain('Un compte existe déjà avec cette adresse e-mail.');
  });

  it('redirige vers /connexion avec le message « registered » après succès', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    component.form.patchValue({ role: 'passenger', fullName: 'Nour', email: 'nour@exemple.tn', password: 'motdepasse1' });
    component.submit();
    await wait(450);
    expect(navigate).toHaveBeenCalledWith('/connexion', { state: { flash: 'registered' } });
  });
});