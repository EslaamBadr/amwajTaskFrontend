import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { EmployeeService } from '../services/employee.service';
import { LeaveService } from '../services/leave.service';
import { Employee, Leave } from '../models';

@Component({
  selector: 'app-employee-print',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: `
    <div class="print-container p-5 fade-in-up" *ngIf="employee()">
      <div class="d-flex justify-content-between align-items-center border-bottom pb-4 mb-4">
        <div>
          <h2 class="fw-bold mb-1">{{ 'SYSTEM_NAME' | translate }}</h2>
          <p class="text-muted mb-0">Human Resources Department</p>
        </div>
        <div class="text-end">
          <h4 class="fw-bold text-uppercase mb-1">{{ 'PRINT.SHEET_TITLE' | translate }}</h4>
          <p class="text-muted mb-0">{{ 'PRINT.GENERATED_ON' | translate }}: {{ today | date:'dd/MM/yyyy' }}</p>
        </div>
      </div>

      <div class="row mb-5 py-3 bg-light rounded-3 border">
        <div class="col-6 mb-3">
          <span class="text-muted d-block small fw-bold text-uppercase">{{ 'EMPLOYEE.NUMBER' | translate }}</span>
          <span class="fs-5 fw-bold">{{ employee()?.employeeNumber }}</span>
        </div>
        <div class="col-6 mb-3">
          <span class="text-muted d-block small fw-bold text-uppercase">{{ 'EMPLOYEE.NAME' | translate }}</span>
          <span class="fs-5 fw-bold">{{ employee()?.fullName }}</span>
        </div>
        <div class="col-6">
          <span class="text-muted d-block small fw-bold text-uppercase">{{ 'EMPLOYEE.QUALIFICATION' | translate }}</span>
          <span class="fs-5">{{ employee()?.qualification!.name }}</span>
        </div>
        <div class="col-6">
          <span class="text-muted d-block small fw-bold text-uppercase">{{ 'EMPLOYEE.BIRTH_DATE' | translate }}</span>
          <span class="fs-5">{{ employee()?.birthDate | date:'dd/MM/yyyy' }}</span>
        </div>
      </div>

      <div>
        <h4 class="fw-bold mb-3">{{ 'EMPLOYEE.TOTAL_LEAVE_DAYS' | translate }}: {{ employee()?.totalLeaveDays ?? 0 }}</h4>
        <table class="table table-bordered table-striped w-100">
          <thead>
            <tr>
              <th class="py-2">{{ 'LEAVE.LEAVE_TYPE' | translate }}</th>
              <th class="py-2">{{ 'LEAVE.START_DATE' | translate }}</th>
              <th class="py-2 text-center">{{ 'LEAVE.DURATION' | translate }}</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let leave of leaves()">
              <td class="py-2">{{ leave.leaveTypeName || leave.leaveType?.name || leave.leaveType }}</td>
              <td class="py-2">{{ leave.startDate | date:'dd/MM/yyyy' }}</td>
              <td class="py-2 text-center fw-bold">{{ leave.duration }}</td>
            </tr>
            <tr *ngIf="leaves().length === 0">
              <td colspan="3" class="text-center py-4 text-muted">{{ 'LEAVE.EMPTY' | translate }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="row mt-5 pt-5 signature-section text-center">
        <div class="col-4">
          <hr class="signature-line">
          <span>Prepared By</span>
        </div>
        <div class="col-4"></div>
        <div class="col-4">
          <hr class="signature-line">
          <span>HR Manager Signature</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .print-container {
      background-color: white !important;
      color: black !important;
      min-height: 100vh;
      font-family: 'Cairo', 'Outfit', sans-serif;
    }
    .signature-line {
      border-top: 1px solid #000;
      margin-bottom: 8px;
    }
    @media print {
      body {
        margin: 0;
      }
      .print-container {
        padding: 0 !important;
      }
    }
  `]
})
export class EmployeePrintComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  employeeService = inject(EmployeeService);
  leaveService = inject(LeaveService);

  employee = signal<Employee | null>(null);
  leaves = signal<Leave[]>([]);
  today = new Date();

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = +idParam;
      this.employeeService.getEmployeeById(id).subscribe({
        next: (emp) => {
          this.employee.set(emp);
          this.leaveService.getEmployeeLeaves(id).subscribe({
            next: (list) => {
              this.leaves.set(list);
              setTimeout(() => {
                window.print();

                window.onafterprint = () => {
                  this.router.navigate(['/employees', id]);
                };
                setTimeout(() => {
                  this.router.navigate(['/employees', id]);
                }, 1000);
              }, 500);
            }
          });
        }
      });
    }
  }
}
