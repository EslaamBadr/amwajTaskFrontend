import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule, MatDialog } from '@angular/material/dialog';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LeaveService } from '../services/leave.service';
import { LookupService } from '../services/lookup.service';
import { Employee, Leave } from '../models';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-leave-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    TranslatePipe,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div [dir]="isRtl() ? 'rtl' : 'ltr'" class="dialog-wrapper">
      <!-- Header -->
      <h2 mat-dialog-title class="dialog-title d-flex justify-content-between align-items-center border-bottom pb-3">
        <span>{{ 'LEAVE.DIALOG_TITLE' | translate }} - {{ data.employee.fullName }}</span>
        <button mat-icon-button mat-dialog-close class="text-muted-custom">
          <mat-icon>close</mat-icon>
        </button>
      </h2>

      <mat-dialog-content class="pt-4">
        <!-- Error Alert -->
        @if (formError()) {
          <div class="alert alert-danger-custom d-flex align-items-center gap-2 mb-3">
            <mat-icon>error</mat-icon>
            <span>{{ formError() | translate }}</span>
          </div>
        }

        <!-- Add Leave Form -->
        <form [formGroup]="leaveForm" (ngSubmit)="onSubmit()" class="leave-form-row mb-4 p-3 border rounded-3 bg-light-custom">

          <!-- Leave Type -->
          <div class="leave-field">
            <label class="form-label-custom-title">{{ 'LEAVE.LEAVE_TYPE' | translate }} *</label>
            <div class="custom-select-wrapper">
              <select formControlName="leaveTypeId" class="custom-select-field">
                <option [ngValue]="null" disabled>{{ 'LEAVE.SELECT_LEAVE_TYPE' | translate }}</option>
                @for (type of lookupService.leaveTypes(); track type.id) {
                  <option [ngValue]="type.id">{{ type.name }}</option>
                }
              </select>
              <mat-icon class="select-arrow-icon">expand_more</mat-icon>
            </div>
          </div>

          <!-- Start Date -->
          <div class="leave-field">
            <label class="form-label-custom-title">{{ 'LEAVE.START_DATE' | translate }} *</label>
            <input type="date"
                   formControlName="startDate"
                   class="custom-date-field">
          </div>

          <!-- Duration -->
          <div class="leave-field leave-field-sm">
            <label class="form-label-custom-title">{{ 'LEAVE.DURATION' | translate }} *</label>
            <input type="number"
                   formControlName="durationDays"
                   class="form-control-custom w-100"
                   min="1"
                   max="30"
                   [placeholder]="'LEAVE.DURATION_PLACEHOLDER' | translate">
            @if (leaveForm.get('durationDays')?.touched && leaveForm.get('durationDays')?.hasError('min')) {
              <div class="error-msg">{{ 'LEAVE.VALIDATION.DURATION_MIN' | translate }}</div>
            }
            @if (leaveForm.get('durationDays')?.touched && leaveForm.get('durationDays')?.hasError('max')) {
              <div class="error-msg">{{ 'LEAVE.VALIDATION.DURATION_MAX' | translate }}</div>
            }
          </div>

          <!-- Submit Button -->
          <div class="leave-field-btn">
            <button type="submit"
                    [disabled]="leaveForm.invalid || adding()"
                    class="btn-primary-custom btn-add-leave w-100">
              @if (adding()) {
                <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              }
              {{ 'LEAVE.ADD' | translate }}
            </button>
          </div>

        </form>

        <!-- Leaves Table -->
        <div class="table-container border rounded-3">
          @if (loading()) {
            <div class="d-flex justify-content-center align-items-center py-5">
              <mat-spinner diameter="30"></mat-spinner>
            </div>
          } @else {
            <table mat-table [dataSource]="leaves()" class="w-100">
              
              <!-- Leave Type -->
              <ng-container matColumnDef="leaveType">
                <th mat-header-cell *matHeaderCellDef>{{ 'LEAVE.LEAVE_TYPE' | translate }}</th>
                <td mat-cell *matCellDef="let element">{{ element.leaveTypeName || element.leaveType?.name || element.leaveType }}</td>
              </ng-container>

              <!-- Start Date -->
              <ng-container matColumnDef="startDate">
                <th mat-header-cell *matHeaderCellDef>{{ 'LEAVE.START_DATE' | translate }}</th>
                <td mat-cell *matCellDef="let element">{{ element.startDate | date:'dd/MM/yyyy' }}</td>
              </ng-container>

              <!-- Duration -->
              <ng-container matColumnDef="duration">
                <th mat-header-cell *matHeaderCellDef class="text-center">{{ 'LEAVE.DURATION' | translate }}</th>
                <td mat-cell *matCellDef="let element" class="text-center font-weight-bold">
                  {{ element.duration }}
                </td>
              </ng-container>

              <!-- Actions -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef class="text-center">{{ 'EMPLOYEE.ACTIONS' | translate }}</th>
                <td mat-cell *matCellDef="let element" class="text-center">
                  <button mat-icon-button (click)="deleteLeave(element)" class="text-danger">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>

              <!-- Empty state -->
              <tr *matNoDataRow>
                <td class="mat-mdc-cell text-center py-4 text-muted" colspan="4">
                  {{ 'LEAVE.EMPTY' | translate }}
                </td>
              </tr>
            </table>
          }
        </div>
      </mat-dialog-content>

      <mat-dialog-actions class="d-flex justify-content-end p-3 border-top gap-2">
        <button mat-flat-button mat-dialog-close class="btn-primary-custom px-4">Done</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-wrapper {
      padding: 10px;
    }
    .dialog-title {
      font-weight: 700;
      color: var(--text-primary);
    }
    .text-muted-custom {
      color: var(--text-secondary) !important;
    }
    .form-label-custom-title {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 6px;
    }
    .bg-light-custom {
      background-color: var(--bg-primary);
      border: 1px solid var(--border-color);
    }
    .table-container {
      background-color: var(--bg-secondary);
      max-height: 250px;
      overflow-y: auto;
    }
    .alert-danger-custom {
      background-color: rgba(239, 68, 68, 0.08);
      border: 1px solid rgba(239, 68, 68, 0.15);
      color: var(--danger-color);
      border-radius: 8px;
      padding: 10px;
      font-size: 0.9rem;
    }
    /* ── Add-leave form row ─────────────────────────────────── */
    .leave-form-row {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: flex-end;
    }
    .leave-field {
      flex: 1 1 160px;
      min-width: 140px;
      display: flex;
      flex-direction: column;
    }
    .leave-field-sm {
      flex: 0 1 110px;
      min-width: 90px;
    }
    .leave-field-btn {
      flex: 0 1 130px;
      min-width: 110px;
      display: flex;
      align-items: flex-end;
    }

    /* Custom native select */
    .custom-select-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }
    .custom-select-field {
      width: 100%;
      appearance: none;
      -webkit-appearance: none;
      background-color: var(--bg-primary);
      border: 1px solid var(--border-color);
      color: var(--text-primary);
      border-radius: 8px;
      padding: 10px 36px 10px 12px;
      font-family: inherit;
      font-size: 0.9rem;
      cursor: pointer;
      transition: border-color 0.2s, box-shadow 0.2s;
      outline: none;
    }
    .custom-select-field:focus {
      border-color: var(--accent-color);
      box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.15);
    }
    .select-arrow-icon {
      position: absolute;
      right: 8px;
      pointer-events: none;
      color: var(--text-secondary);
      font-size: 20px;
      width: 20px;
      height: 20px;
    }
    [dir="rtl"] .select-arrow-icon {
      right: auto;
      left: 8px;
    }
    [dir="rtl"] .custom-select-field {
      padding: 10px 12px 10px 36px;
    }

    /* Custom date input */
    .custom-date-field {
      width: 100%;
      background-color: var(--bg-primary);
      border: 1px solid var(--border-color);
      color: var(--text-primary);
      border-radius: 8px;
      padding: 10px 12px;
      font-family: inherit;
      font-size: 0.9rem;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .custom-date-field:focus {
      border-color: var(--accent-color);
      box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.15);
    }
    /* Style the native date picker icon */
    .custom-date-field::-webkit-calendar-picker-indicator {
      cursor: pointer;
      opacity: 0.6;
      filter: var(--date-icon-filter, none);
    }
    .custom-date-field::-webkit-calendar-picker-indicator:hover {
      opacity: 1;
    }

    /* Validation error message */
    .error-msg {
      color: var(--danger-color);
      font-size: 0.75rem;
      margin-top: 4px;
    }

    /* Add leave button */
    .btn-add-leave {
      white-space: nowrap;
      height: 42px;
      font-weight: 600;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-family: inherit;
      font-size: 0.9rem;
    }
  `]
})
export class LeaveDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private translate = inject(TranslateService);

  leaveService = inject(LeaveService);
  lookupService = inject(LookupService);
  dialogRef = inject(MatDialogRef<LeaveDialogComponent>);
  data = inject<{ employee: Employee }>(MAT_DIALOG_DATA);
  toastr = inject(ToastrService);
  dialog = inject(MatDialog);

  leaves = signal<Leave[]>([]);
  loading = signal<boolean>(false);
  adding = signal<boolean>(false);
  formError = signal<string | null>(null);

  displayedColumns: string[] = ['leaveType', 'startDate', 'duration', 'actions'];

  leaveForm = this.fb.group({
    leaveTypeId: [null as number | null, Validators.required],
    startDate: ['', Validators.required],
    durationDays: [null as number | null, [Validators.required, Validators.min(1), Validators.max(30)]]
  });

  ngOnInit() {
    this.lookupService.getLeaveTypes().subscribe();
    this.loadLeaves();
  }

  isRtl(): boolean {
    return this.translate.currentLang() === 'ar';
  }

  loadLeaves() {
    this.loading.set(true);
    this.leaveService.getEmployeeLeaves(this.data.employee.id).subscribe({
      next: (list) => {
        this.leaves.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onSubmit() {
    if (this.leaveForm.invalid) return;

    this.formError.set(null);
    const val = this.leaveForm.value;
    const duration = val.durationDays!;
    const leaveTypeId = val.leaveTypeId!;
    const startDate = val.startDate!;

    // 1. Duration validation (1 to 30 days)
    if (duration < 1 || duration > 30) {
      this.formError.set('LEAVE.VALIDATION.DURATION_MAX');
      return;
    }

    // 2. Overlapping Leaves checking
    const newStart = new Date(startDate);
    newStart.setHours(0, 0, 0, 0);
    const newEnd = new Date(newStart);
    newEnd.setDate(newEnd.getDate() + duration - 1);

    const overlap = this.leaves().some(l => {
      const exStart = new Date(l.startDate);
      exStart.setHours(0, 0, 0, 0);
      const exEnd = new Date(exStart);
      exEnd.setDate(exEnd.getDate() + l.duration - 1);
      return newStart <= exEnd && exStart <= newEnd;
    });

    if (overlap) {
      this.formError.set('LEAVE.VALIDATION.OVERLAP');
      return;
    }

    // 3. Yearly limit checking
    const targetYear = newStart.getFullYear();
    const existingTypeDays = this.leaves()
      .filter(l => l.leaveTypeId === leaveTypeId && new Date(l.startDate).getFullYear() === targetYear)
      .reduce((sum, l) => sum + l.duration, 0);

    if (existingTypeDays + duration > 30) {
      this.formError.set('LEAVE.VALIDATION.EXCEEDS_LIMIT');
      return;
    }

    // 4. Call Service to Save Leave
    this.adding.set(true);
    const formattedDate = newStart.toISOString().split('T')[0];

    this.leaveService.addLeave({
      employeeId: this.data.employee.id,
      leaveTypeId,
      startDate: formattedDate,
      duration: duration
    }).subscribe({
      next: () => {
        this.adding.set(false);
        this.leaveForm.reset();
        this.dialogRef.close();
        this.loadLeaves();
        this.toastr.success(this.translate.instant('LEAVE.CREATED_SUCCESS'));
      },
      error: (err) => {
        this.adding.set(false);
        this.handleBackendError(err);
      }
    });
  }

  deleteLeave(leave: Leave) {
    this.leaveService.deleteLeave(leave.id).subscribe({
      next: () => {
        this.loadLeaves();
        this.toastr.success(
          this.translate.instant('LEAVE.DELETED_SUCCESS')
        );
      },
      error: () => {
        this.toastr.error(
          this.translate.instant('COMMON.ERROR')
        );
      }
    });
  }


  private handleBackendError(err: any) {
    const errorMsg = err.error?.message;
    if (errorMsg === 'LEAVE_OVERLAP') {
      this.formError.set('LEAVE.VALIDATION.OVERLAP');
    } else if (errorMsg === 'EXCEEDS_YEARLY_LIMIT') {
      this.formError.set('LEAVE.VALIDATION.EXCEEDS_LIMIT');
    } else if (errorMsg === 'INVALID_DURATION_RANGE') {
      this.formError.set('LEAVE.VALIDATION.DURATION_MAX');
    } else {
      this.formError.set(err.error || 'An error occurred while saving the leave.');
    }
  }
}
