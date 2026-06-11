import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { LookupService, LookupItem } from '../services/lookup.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-leave-types',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslatePipe,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule
  ],
  template: `
    <div class="container-fluid fade-in-up">

      <div class="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
        <div>
          <h1 class="page-title mb-1">{{ 'LEAVE_TYPE.LIST_TITLE' | translate }}</h1>
          <p class="page-subtitle text-muted mb-0">{{ 'LEAVE_TYPE.SUBTITLE' | translate }}</p>
        </div>
        <button mat-flat-button (click)="openAddForm()" class="btn-primary-custom d-flex align-items-center gap-1">
          <mat-icon>add</mat-icon>
          <span>{{ 'LEAVE_TYPE.ADD' | translate }}</span>
        </button>
      </div>

      @if (showForm()) {
        <div class="form-card mat-mdc-card p-4 mb-4 fade-in-up">
          <h5 class="form-card-title mb-3">
            <mat-icon class="me-2 align-middle">{{ editingItem() ? 'edit' : 'add_circle' }}</mat-icon>
            {{ (editingItem() ? 'LEAVE_TYPE.EDIT' : 'LEAVE_TYPE.ADD') | translate }}
          </h5>
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="d-flex gap-3 align-items-start flex-wrap">
            <mat-form-field appearance="outline" class="flex-grow-1">
              <mat-label>{{ 'LEAVE_TYPE.NAME' | translate }}</mat-label>
              <input matInput formControlName="name" [placeholder]="'LEAVE_TYPE.NAME_PLACEHOLDER' | translate" autocomplete="off">
              @if (form.get('name')?.touched && form.get('name')?.hasError('required')) {
                <mat-error>{{ 'LEAVE_TYPE.FORM.NAME_REQUIRED' | translate }}</mat-error>
              }
              @if (form.get('name')?.touched && form.get('name')?.hasError('minlength')) {
                <mat-error>{{ 'LEAVE_TYPE.FORM.NAME_MIN' | translate }}</mat-error>
              }
            </mat-form-field>
            <div class="d-flex gap-2 pt-1">
              <button mat-flat-button type="submit" [disabled]="form.invalid || saving()" class="btn-primary-custom">
                @if (saving()) {
                  <span class="spinner-border spinner-border-sm me-1" role="status"></span>
                }
                {{ 'COMMON.SAVE' | translate }}
              </button>
              <button mat-stroked-button type="button" (click)="cancelForm()" class="btn-cancel">
                {{ 'COMMON.CANCEL' | translate }}
              </button>
            </div>
          </form>
        </div>
      }

      <div class="mat-mdc-card overflow-hidden">
        @if (loading()) {
          <div class="d-flex justify-content-center align-items-center py-5">
            <mat-spinner diameter="40"></mat-spinner>
          </div>
        } @else {
          <div class="table-responsive">
            <table mat-table [dataSource]="items()" class="w-100">

              <ng-container matColumnDef="index">
                <th mat-header-cell *matHeaderCellDef class="col-index">#</th>
                <td mat-cell *matCellDef="let element; let i = index" class="col-index text-muted">{{ i + 1 }}</td>
              </ng-container>

              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>{{ 'LEAVE_TYPE.NAME' | translate }}</th>
                <td mat-cell *matCellDef="let element">
                  <span class="item-name-badge">
                    <mat-icon class="badge-icon">event</mat-icon>
                    {{ element.name }}
                  </span>
                </td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef class="text-center">{{ 'EMPLOYEE.ACTIONS' | translate }}</th>
                <td mat-cell *matCellDef="let element" class="text-center">
                  <div class="d-flex justify-content-center gap-1">
                    <button mat-icon-button
                            [matTooltip]="'EMPLOYEE.EDIT' | translate"
                            (click)="openEditForm(element)"
                            class="btn-action btn-edit">
                      <mat-icon>edit</mat-icon>
                    </button>
                    <button mat-icon-button
                            [matTooltip]="'EMPLOYEE.DELETE' | translate"
                            (click)="deleteItem(element)"
                            class="btn-action btn-delete">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="table-row-hover"></tr>

              <tr *matNoDataRow>
                <td class="mat-mdc-cell text-center py-5" colspan="3">
                  <mat-icon class="empty-icon text-muted mb-2 d-block mx-auto">event_busy</mat-icon>
                  <span class="text-muted">{{ 'COMMON.NO_DATA' | translate }}</span>
                </td>
              </tr>
            </table>
          </div>

          <div class="d-flex justify-content-end px-3 py-2 border-top">
            <span class="count-badge">{{ 'LEAVE_TYPE.TOTAL' | translate }}: <strong>{{ items().length }}</strong></span>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-title {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .page-subtitle { font-size: 0.9rem; }
    .form-card { border: 1px solid var(--border-color) !important; }
    .form-card-title {
      font-weight: 600;
      color: var(--text-primary);
      display: flex;
      align-items: center;
    }
    .btn-cancel {
      border-color: var(--border-color) !important;
      color: var(--text-secondary) !important;
      border-radius: 8px !important;
    }
    .col-index { width: 60px; text-align: center; }
    .item-name-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(34, 197, 94, 0.08);
      color: var(--success-color);
      padding: 5px 14px;
      border-radius: 6px;
      font-weight: 500;
    }
    .badge-icon { font-size: 16px; width: 16px; height: 16px; }
    .btn-action {
      width: 36px; height: 36px;
      display: inline-flex; align-items: center; justify-content: center;
      transition: transform 0.2s;
    }
    .btn-action:hover { transform: scale(1.1); }
    .btn-edit  { color: var(--warning-color) !important; }
    .btn-delete{ color: var(--danger-color)  !important; }
    .table-row-hover:hover { background: rgba(0,0,0,0.01) !important; }
    .empty-icon { font-size: 36px; width: 36px; height: 36px; }
    .count-badge { font-size: 0.85rem; color: var(--text-secondary); }
  `]
})
export class LeaveTypesComponent implements OnInit {
  private lookupService = inject(LookupService);
  private translate = inject(TranslateService);
  private fb = inject(FormBuilder);

  displayedColumns = ['index', 'name', 'actions'];
  items = signal<LookupItem[]>([]);
  loading = signal(false);
  saving = signal(false);
  showForm = signal(false);
  editingItem = signal<LookupItem | null>(null);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]]
  });

  ngOnInit() { this.loadItems(); }

  loadItems() {
    this.loading.set(true);
    this.lookupService.getLeaveTypes().subscribe({
      next: (res) => { this.items.set(res); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openAddForm() {
    this.editingItem.set(null);
    this.form.reset();
    this.showForm.set(true);
  }

  openEditForm(item: LookupItem) {
    this.editingItem.set(item);
    this.form.patchValue({ name: item.name });
    this.showForm.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelForm() {
    this.showForm.set(false);
    this.editingItem.set(null);
    this.form.reset();
  }

  onSubmit() {
    if (this.form.invalid) return;
    const dto = { name: this.form.value.name! };
    this.saving.set(true);

    const editing = this.editingItem();
    const obs = editing
      ? this.lookupService.updateLeaveType(editing.id, dto)
      : this.lookupService.createLeaveType(dto);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelForm();
        this.loadItems();
        Swal.fire({
          title: this.translate.instant(editing ? 'LEAVE_TYPE.UPDATED_SUCCESS' : 'LEAVE_TYPE.CREATED_SUCCESS'),
          icon: 'success', timer: 1500, showConfirmButton: false
        });
      },
      error: () => { this.saving.set(false); }
    });
  }

  deleteItem(item: LookupItem) {
    Swal.fire({
      title: this.translate.instant('COMMON.CONFIRM_DELETE_TITLE'),
      text: this.translate.instant('LEAVE_TYPE.CONFIRM_DELETE_TEXT'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: this.translate.instant('EMPLOYEE.CONFIRM_DELETE_YES'),
      cancelButtonText: this.translate.instant('EMPLOYEE.CONFIRM_DELETE_NO')
    }).then(result => {
      if (result.isConfirmed) {
        this.lookupService.deleteLeaveType(item.id).subscribe({
          next: () => {
            this.loadItems();
            Swal.fire({ title: this.translate.instant('LEAVE_TYPE.DELETED_SUCCESS'), icon: 'success', timer: 1500, showConfirmButton: false });
          }
        });
      }
    });
  }
}
