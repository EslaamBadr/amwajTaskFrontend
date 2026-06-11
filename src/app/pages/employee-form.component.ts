import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { EmployeeService } from '../services/employee.service';
import { LookupService } from '../services/lookup.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="container-fluid max-width-container fade-in-up">
      <div class="mb-4">
        <div class="d-flex align-items-center gap-2 mb-1">
          <button mat-icon-button routerLink="/employees" class="back-btn text-muted-custom">
            <mat-icon>{{ isRtl() ? 'arrow_forward' : 'arrow_back' }}</mat-icon>
          </button>
          <h1 class="page-title mb-0">
            {{ (isEditMode() ? 'EMPLOYEE.EDIT_TITLE' : 'EMPLOYEE.ADD_TITLE') | translate }}
          </h1>
        </div>
        <p class="page-subtitle text-muted ms-5">{{ 'SYSTEM_NAME' | translate }}</p>
      </div>

      <mat-card class="p-4 p-sm-5 card-form">
        <form [formGroup]="employeeForm" (ngSubmit)="onSubmit()" class="row g-4">
          <div class="col-12 col-md-6">
            <label class="form-label-custom-title">{{ 'EMPLOYEE.NUMBER' | translate }} *</label>
            <input type="text" 
                   formControlName="employeeNumber" 
                   class="form-control-custom w-100" 
                   [placeholder]="'EMPLOYEE.NUMBER' | translate">
            @if (employeeForm.get('employeeNumber')?.touched && employeeForm.get('employeeNumber')?.hasError('required')) {
              <div class="error-msg-custom">{{ 'EMPLOYEE.FORM.NUMBER_REQUIRED' | translate }}</div>
            }
            @if (employeeForm.get('employeeNumber')?.touched && employeeForm.get('employeeNumber')?.hasError('duplicate')) {
              <div class="error-msg-custom">{{ 'EMPLOYEE.FORM.DUPLICATE_NUMBER' | translate }}</div>
            }
          </div>

          <div class="col-12 col-md-6">
            <label class="form-label-custom-title">{{ 'EMPLOYEE.NAME' | translate }} *</label>
            <input type="text" 
                   formControlName="employeeName" 
                   class="form-control-custom w-100" 
                   [placeholder]="'EMPLOYEE.NAME' | translate">
            @if (employeeForm.get('employeeName')?.touched && employeeForm.get('employeeName')?.hasError('required')) {
              <div class="error-msg-custom">{{ 'EMPLOYEE.FORM.NAME_REQUIRED' | translate }}</div>
            }
            @if (employeeForm.get('employeeName')?.touched && employeeForm.get('employeeName')?.hasError('duplicate')) {
              <div class="error-msg-custom">{{ 'EMPLOYEE.FORM.DUPLICATE_NAME' | translate }}</div>
            }
          </div>

          <div class="col-12 col-md-6">
            <label class="form-label-custom-title d-block">{{ 'EMPLOYEE.BIRTH_DATE' | translate }} *</label>
            <mat-form-field appearance="outline" class="w-100 datepicker-field">
              <input matInput [matDatepicker]="picker" formControlName="birthDate" readonly (click)="picker.open()">
              <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
              <mat-datepicker #picker></mat-datepicker>
            </mat-form-field>
            @if (employeeForm.get('birthDate')?.touched && employeeForm.get('birthDate')?.hasError('required')) {
              <div class="error-msg-custom mt-[-15px]">{{ 'EMPLOYEE.FORM.BIRTH_DATE_REQUIRED' | translate }}</div>
            }
          </div>

          <div class="col-12 col-md-6">
            <label class="form-label-custom-title d-block">{{ 'EMPLOYEE.QUALIFICATION' | translate }} *</label>
            <mat-form-field appearance="outline" class="w-100 select-field">
              <mat-select formControlName="qualificationId">
                @for (qual of lookupService.qualifications(); track qual.id) {
                  <mat-option [value]="qual.id">{{ qual.name }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            @if (employeeForm.get('qualificationId')?.touched && employeeForm.get('qualificationId')?.hasError('required')) {
              <div class="error-msg-custom mt-[-15px]">{{ 'EMPLOYEE.FORM.QUALIFICATION_REQUIRED' | translate }}</div>
            }
          </div>

          <div class="col-12 d-flex justify-content-end gap-2 mt-4">
            <button mat-stroked-button type="button" routerLink="/employees" class="py-2 px-4 border-color-custom text-muted-custom">
              {{ 'COMMON.CANCEL' | translate }}
            </button>
            <button mat-flat-button type="submit" 
                    [disabled]="employeeForm.invalid || loading()" 
                    class="btn-primary-custom py-2 px-4">
              @if (loading()) {
                <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              }
              {{ 'COMMON.SAVE' | translate }}
            </button>
          </div>
        </form>
      </mat-card>
    </div>
  `,
  styles: [`
    .max-width-container {
      max-width: 800px;
    }
    .page-title {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .card-form {
      border: 1px solid var(--border-color) !important;
    }
    .form-label-custom-title {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 6px;
    }
    .error-msg-custom {
      color: var(--danger-color);
      font-size: 0.8rem;
      margin-top: 4px;
    }
    .text-muted-custom {
      color: var(--text-secondary) !important;
    }
    .border-color-custom {
      border-color: var(--border-color) !important;
      border-radius: 8px !important;
    }
    .back-btn {
      width: 40px;
      height: 40px;
    }

    ::ng-deep .datepicker-field .mat-mdc-text-field-wrapper,
    ::ng-deep .select-field .mat-mdc-text-field-wrapper {
      background-color: var(--bg-primary) !important;
      border-radius: 8px !important;
      padding-top: 0 !important;
      padding-bottom: 0 !important;
    }
    ::ng-deep .datepicker-field .mat-mdc-form-field-flex,
    ::ng-deep .select-field .mat-mdc-form-field-flex {
      align-items: center !important;
    }
    ::ng-deep .datepicker-field .mat-mdc-form-field-infix,
    ::ng-deep .select-field .mat-mdc-form-field-infix {
      padding-top: 10px !important;
      padding-bottom: 10px !important;
      min-height: auto !important;
    }
    ::ng-deep .mat-mdc-form-field-subscript-wrapper {
      display: none !important;
    }
  `]
})
export class EmployeeFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private translate = inject(TranslateService);

  employeeService = inject(EmployeeService);
  lookupService = inject(LookupService);

  isEditMode = signal<boolean>(false);
  employeeId = signal<number | null>(null);
  loading = signal<boolean>(false);

  employeeForm = this.fb.group({
    employeeNumber: ['', Validators.required],
    employeeName: ['', Validators.required],
    birthDate: ['', Validators.required],
    qualificationId: [null as number | null, Validators.required]
  });

  ngOnInit() {
    // Load lookup data
    this.lookupService.getQualifications().subscribe();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode.set(true);
      const id = +idParam;
      this.employeeId.set(id);

      // Disable employee number control for edit mode
      this.employeeForm.get('employeeNumber')?.disable();

      this.loading.set(true);
      this.employeeService.getEmployeeById(id).subscribe({
        next: (emp) => {
          this.employeeForm.patchValue({
            employeeNumber: emp.employeeNumber as any,
            employeeName: emp.fullName,
            birthDate: emp.birthDate as any,
            qualificationId: emp.qualificationId
          });
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
    }
  }

  isRtl(): boolean {
    return this.translate.currentLang() === 'ar';
  }

  onSubmit() {
    if (this.employeeForm.invalid) return;

    this.loading.set(true);

    this.employeeForm.get('employeeNumber')?.setErrors(null);
    this.employeeForm.get('employeeName')?.setErrors(null);

    const val = this.employeeForm.getRawValue();

    const formattedBirthDate = new Date(val.birthDate!).toISOString().split('T')[0];

    if (this.isEditMode()) {
      const updatePayload = {
        fullName: val.employeeName!,
        birthDate: formattedBirthDate,
        qualificationId: val.qualificationId!
      };
      this.employeeService.updateEmployee(this.employeeId()!, updatePayload).subscribe({
        next: () => {
          this.loading.set(false);
          Swal.fire({
            title: this.translate.instant('EMPLOYEE.UPDATED_SUCCESS'),
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
          this.router.navigate(['/employees']);
        },
        error: (err) => {
          this.loading.set(false);
          this.handleBackendError(err);
        }
      });
    } else {
      const createPayload = {
        employeeNumber: +val.employeeNumber!,
        fullName: val.employeeName!,
        birthDate: formattedBirthDate,
        qualificationId: val.qualificationId!
      };
      this.employeeService.createEmployee(createPayload).subscribe({
        next: () => {
          this.loading.set(false);
          Swal.fire({
            title: this.translate.instant('EMPLOYEE.CREATED_SUCCESS'),
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
          this.router.navigate(['/employees']);
        },
        error: (err) => {
          this.loading.set(false);
          this.handleBackendError(err);
        }
      });
    }
  }

  private handleBackendError(err: any) {
    if (err.status === 400 && err.error === 'Employee number already exists.') {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: this.translate.instant('EMPLOYEE.FORM.DUPLICATE_NUMBER'),
        confirmButtonColor: '#4f46e5'
      });
    } else if (err.status === 400 && err.error === 'Employee name already exists.') {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: this.translate.instant('EMPLOYEE.FORM.DUPLICATE_NAME'),
        confirmButtonColor: '#4f46e5'
      });
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.error || 'An unexpected error occurred.',
        confirmButtonColor: '#4f46e5'
      });
    }
  }
}
