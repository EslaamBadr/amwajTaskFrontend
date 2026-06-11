import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EmployeeService } from '../services/employee.service';
import { LeaveService } from '../services/leave.service';
import { Employee, Leave } from '../models';

@Component({
  selector: 'app-employee-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    TranslatePipe,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="container-fluid max-width-container fade-in-up">
      <!-- Header -->
      <div class="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
        <div class="d-flex align-items-center gap-2">
          <button mat-icon-button routerLink="/employees" class="back-btn text-muted-custom">
            <mat-icon>{{ isRtl() ? 'arrow_forward' : 'arrow_back' }}</mat-icon>
          </button>
          <h1 class="page-title mb-0">{{ 'EMPLOYEE.DETAILS_TITLE' | translate }}</h1>
        </div>
        <div class="d-flex gap-2">
          <a mat-flat-button [routerLink]="['/employees', employeeId(), 'print']" class="btn-primary-custom d-flex align-items-center gap-1">
            <mat-icon>print</mat-icon>
            <span>{{ 'EMPLOYEE.PRINT' | translate }}</span>
          </a>
        </div>
      </div>

      @if (loading()) {
        <div class="d-flex justify-content-center align-items-center py-5">
          <mat-spinner diameter="40"></mat-spinner>
        </div>
      } @else if (employee()) {
        <div class="row g-4 mb-4">
          <div class="col-12 col-md-6 col-lg-3">
            <div class="info-card p-3 d-flex align-items-center gap-3">
              <div class="icon-box info-bg-blue">
                <mat-icon>badge</mat-icon>
              </div>
              <div>
                <div class="text-muted small fw-bold">{{ 'EMPLOYEE.NUMBER' | translate }}</div>
                <div class="h5 mb-0 fw-bold">{{ employee()?.employeeNumber }}</div>
              </div>
            </div>
          </div>
          <div class="col-12 col-md-6 col-lg-3">
            <div class="info-card p-3 d-flex align-items-center gap-3">
              <div class="icon-box info-bg-indigo">
                <mat-icon>person</mat-icon>
              </div>
              <div>
                <div class="text-muted small fw-bold">{{ 'EMPLOYEE.NAME' | translate }}</div>
                <div class="h5 mb-0 fw-bold">{{ employee()?.fullName }}</div>
              </div>
            </div>
          </div>
          <div class="col-12 col-md-6 col-lg-3">
            <div class="info-card p-3 d-flex align-items-center gap-3">
              <div class="icon-box info-bg-purple">
                <mat-icon>school</mat-icon>
              </div>
              <div>
                <div class="text-muted small fw-bold">{{ 'EMPLOYEE.QUALIFICATION' | translate }}</div>
                <div class="h5 mb-0 fw-bold">{{ employee()?.qualification!.name }}</div>
              </div>
            </div>
          </div>
          <div class="col-12 col-md-6 col-lg-3">
            <div class="info-card p-3 d-flex align-items-center gap-3">
              <div class="icon-box info-bg-green">
                <mat-icon>cake</mat-icon>
              </div>
              <div>
                <div class="text-muted small fw-bold">{{ 'EMPLOYEE.BIRTH_DATE' | translate }}</div>
                <div class="h5 mb-0 fw-bold">{{ employee()?.birthDate | date:'dd/MM/yyyy' }}</div>
              </div>
            </div>
          </div>
        </div>

        <mat-card class="p-4 mb-4">
          <div class="card-title-box mb-3 d-flex align-items-center gap-2">
            <mat-icon class="text-indigo">date_range</mat-icon>
            <h2 class="h5 mb-0 fw-bold">{{ 'EMPLOYEE.TOTAL_LEAVE_DAYS' | translate }} ({{ employee()?.totalLeaveDays ?? 0 }})</h2>
          </div>

          <div class="table-responsive">
            <table mat-table [dataSource]="leaves()" class="w-100">

              <ng-container matColumnDef="leaveType">
                <th mat-header-cell *matHeaderCellDef>{{ 'LEAVE.LEAVE_TYPE' | translate }}</th>
                <td mat-cell *matCellDef="let element">{{ element.leaveTypeName || element.leaveType?.name || element.leaveType }}</td>
              </ng-container>

              <ng-container matColumnDef="startDate">
                <th mat-header-cell *matHeaderCellDef>{{ 'LEAVE.START_DATE' | translate }}</th>
                <td mat-cell *matCellDef="let element">{{ element.startDate | date:'dd/MM/yyyy' }}</td>
              </ng-container>

              <ng-container matColumnDef="duration">
                <th mat-header-cell *matHeaderCellDef class="text-center">{{ 'LEAVE.DURATION' | translate }}</th>
                <td mat-cell *matCellDef="let element" class="text-center font-weight-bold">
                  {{ element.duration }}
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>

              <tr *matNoDataRow>
                <td class="mat-mdc-cell text-center py-4 text-muted" colspan="3">
                  {{ 'LEAVE.EMPTY' | translate }}
                </td>
              </tr>
            </table>
          </div>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .max-width-container {
      max-width: 1000px;
    }
    .page-title {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .text-muted-custom {
      color: var(--text-secondary) !important;
    }
    .back-btn {
      width: 40px;
      height: 40px;
    }
    .info-card {
      background-color: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      box-shadow: var(--shadow-sm);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .info-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }
    .icon-box {
      width: 48px;
      height: 48px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .icon-box mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
    }
    .info-bg-blue { background-color: rgba(59, 130, 246, 0.08); color: #3b82f6; }
    .info-bg-indigo { background-color: rgba(99, 102, 241, 0.08); color: #6366f1; }
    .info-bg-purple { background-color: rgba(168, 85, 247, 0.08); color: #a855f7; }
    .info-bg-green { background-color: rgba(34, 197, 94, 0.08); color: #22c55e; }
    .text-indigo { color: var(--accent-color); }
  `]
})
export class EmployeeDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private translate = inject(TranslateService);

  employeeService = inject(EmployeeService);
  leaveService = inject(LeaveService);

  employeeId = signal<number>(0);
  employee = signal<Employee | null>(null);
  leaves = signal<Leave[]>([]);
  loading = signal<boolean>(false);
  displayedColumns: string[] = ['leaveType', 'startDate', 'duration'];

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = +idParam;
      this.employeeId.set(id);
      this.loadAllData(id);
    }
  }

  isRtl(): boolean {
    return this.translate.currentLang() === 'ar';
  }

  loadAllData(id: number) {
    this.loading.set(true);
    this.employeeService.getEmployeeById(id).subscribe({
      next: (emp) => {
        this.employee.set(emp);
        this.leaveService.getEmployeeLeaves(id).subscribe({
          next: (leaveList) => {
            this.leaves.set(leaveList);
            this.loading.set(false);
          },
          error: () => this.loading.set(false)
        });
      },
      error: () => this.loading.set(false)
    });
  }
}
