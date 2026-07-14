import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { IssueService, Issue, IssueSummary } from '../services/issue.service';

const priorities = ['alta', 'media', 'baja'] as const;
const statuses = ['abierto', 'en progreso', 'completado'] as const;

@Component({
  selector: 'app-issues',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="page">
      <section class="header">
        <div>
          <h1>Gestión de Incidencias</h1>
          <p>Filtrado, creación y actualización de estados.</p>
        </div>
        <button class="secondary" (click)="logout()">Cerrar sesión</button>
      </section>

      <section class="summary-card">
        <div><strong>Total</strong><span>{{ summary?.total ?? 0 }}</span></div>
        <div><strong>Abierto</strong><span>{{ summary?.abierto ?? 0 }}</span></div>
        <div><strong>En progreso</strong><span>{{ summary?.en_progreso ?? 0 }}</span></div>
        <div><strong>Completado</strong><span>{{ summary?.completado ?? 0 }}</span></div>
      </section>

      <section class="form-card">
        <h2>Nueva incidencia</h2>
        <form [formGroup]="issueForm" (ngSubmit)="createIssue()">
          <label>
            Título
            <input formControlName="title" />
          </label>
          <label>
            Descripción
            <textarea rows="4" formControlName="description"></textarea>
          </label>
          <label>
            Prioridad
            <select formControlName="priority">
              <option *ngFor="let item of priorities" [value]="item">{{ item }}</option>
            </select>
          </label>
          <button type="submit" [disabled]="issueForm.invalid">Crear incidencia</button>
        </form>
      </section>

      <section class="filters">
        <label>
          Estado
          <select [(ngModel)]="filterStatus" (change)="loadIssues()">
            <option value="">Todos</option>
            <option *ngFor="let item of statuses" [value]="item">{{ item }}</option>
          </select>
        </label>
        <label>
          Prioridad
          <select [(ngModel)]="filterPriority" (change)="loadIssues()">
            <option value="">Todas</option>
            <option *ngFor="let item of priorities" [value]="item">{{ item }}</option>
          </select>
        </label>
      </section>

      <section class="issues-list">
        <div *ngFor="let issue of issues" class="issue-card">
          <div class="issue-row">
            <div>
              <h3>{{ issue.title }}</h3>
              <p>{{ issue.description }}</p>
            </div>
            <div class="meta">
              <span>Prioridad: {{ issue.priority }}</span>
              <span>Estado: {{ issue.status }}</span>
              <span>Creado: {{ issue.created_at | date:'short' }}</span>
            </div>
          </div>
          <div class="actions">
            <label>
              Estado
              <select [value]="issue.status" (change)="updateIssue(issue, { status: $any($event.target).value })">
                <option *ngFor="let item of statuses" [value]="item">{{ item }}</option>
              </select>
            </label>
            <label>
              Prioridad
              <select [value]="issue.priority" (change)="updateIssue(issue, { priority: $any($event.target).value })">
                <option *ngFor="let item of priorities" [value]="item">{{ item }}</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      <p class="error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </div>
  `,
  styles: [
    ".page { max-width: 1120px; margin: 32px auto; padding: 16px; }",
    ".header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; gap: 16px; }",
    ".header button { padding: 10px 18px; border: none; border-radius: 8px; background: #d32f2f; color: white; cursor: pointer; }",
    ".summary-card { display: grid; grid-template-columns: repeat(4, minmax(100px, 1fr)); gap: 16px; margin-bottom: 24px; background: #fff; padding: 20px; border-radius: 14px; box-shadow: 0 10px 24px rgba(0,0,0,.06); }",
    ".summary-card div { display: flex; flex-direction: column; gap: 8px; }",
    ".summary-card span { font-size: 1.4rem; font-weight: 700; }",
    ".form-card { background: #fff; padding: 20px; border-radius: 14px; box-shadow: 0 10px 24px rgba(0,0,0,.06); margin-bottom: 24px; }",
    "label { display: block; margin-bottom: 14px; font-weight: 600; }",
    "input, textarea, select { width: 100%; padding: 10px 12px; border: 1px solid #cfd8dc; border-radius: 8px; margin-top: 6px; }",
    "button { margin-top: 4px; padding: 12px 18px; border: none; border-radius: 8px; background: #1976d2; color: #fff; cursor: pointer; }",
    ".filters { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; }",
    ".issues-list { display: grid; gap: 18px; }",
    ".issue-card { background: #fff; border-radius: 14px; padding: 18px; box-shadow: 0 10px 20px rgba(0,0,0,.04); }",
    ".issue-row { display: flex; justify-content: space-between; gap: 24px; flex-wrap: wrap; }",
    ".meta { display: grid; gap: 10px; margin-top: 8px; font-size: .95rem; color: #555; }",
    ".actions { display: flex; gap: 16px; flex-wrap: wrap; margin-top: 16px; }",
    ".error { color: #b00020; margin-top: 18px; }",
  ]
})
export class IssuesComponent implements OnInit {
  issues: Issue[] = [];
  summary: IssueSummary | null = null;
  errorMessage = '';
  priorities = [...priorities];
  statuses = [...statuses];
  filterStatus = '';
  filterPriority = '';

  issueForm = this.fb.group({
    title: [''],
    description: [''],
    priority: ['media'],
  });

  constructor(private issueService: IssueService, private auth: AuthService, private router: Router, private fb: FormBuilder) {}

  ngOnInit(): void {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadIssues();
    this.loadSummary();
  }

  private token(): string | null {
    return this.auth.getToken();
  }

  loadIssues(): void {
    this.issueService.list(this.token(), this.filterStatus || undefined, this.filterPriority || undefined).subscribe({
      next: issues => this.issues = issues,
      error: () => this.errorMessage = 'Error al cargar incidencias. Por favor, inicia sesión de nuevo.'
    });
  }

  loadSummary(): void {
    this.issueService.summary(this.token()).subscribe({
      next: summary => this.summary = summary,
      error: () => this.errorMessage = 'Error al cargar resumen.'
    });
  }

  createIssue(): void {
    if (this.issueForm.invalid) {
      return;
    }

    const value = this.issueForm.value;
    const payload = {
      title: value.title ?? '',
      description: value.description ?? '',
      priority: value.priority ?? 'media',
    };

    this.issueService.create(this.token(), payload).subscribe({
      next: () => {
        this.issueForm.reset({ title: '', description: '', priority: 'media' });
        this.loadIssues();
        this.loadSummary();
      },
      error: () => this.errorMessage = 'No se pudo crear la incidencia.'
    });
  }

  updateIssue(issue: Issue, changes: { status?: string; priority?: string }): void {
    this.issueService.update(this.token(), issue.id, changes).subscribe({
      next: () => {
        this.loadIssues();
        this.loadSummary();
      },
      error: () => this.errorMessage = 'No se pudo actualizar la incidencia.'
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
