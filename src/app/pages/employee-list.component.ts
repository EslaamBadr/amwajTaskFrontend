import { Component, inject, signal, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../services/employee.service';
import { Employee } from '../models';
import Swal from 'sweetalert2';
import { LeaveDialogComponent } from '../shared/leave-dialog.component';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    TranslatePipe,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    FormsModule
  ],
  template: `
    <div class="container-fluid fade-in-up">
      <div class="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
        <div>
          <h1 class="page-title mb-1">{{ 'EMPLOYEE.LIST_TITLE' | translate }}</h1>
          <p class="page-subtitle text-muted">{{ 'SYSTEM_NAME' | translate }}</p>
        </div>
        <a mat-flat-button routerLink="/employees/new" class="btn-primary-custom d-flex align-items-center gap-1">
          <mat-icon>add</mat-icon>
          <span>{{ 'EMPLOYEE.ADD_EMPLOYEE' | translate }}</span>
        </a>
      </div>

      <div class="mat-mdc-card p-4 mb-4 search-card">
        <div class="row g-3">
          <div class="col-12 col-md-5">
            <label class="form-label small fw-bold">{{ 'EMPLOYEE.NAME' | translate }}</label>
            <div class="input-group">
              <span class="input-group-text">
                <mat-icon class="search-icon">search</mat-icon>
              </span>
              <input type="text"
                     [(ngModel)]="searchName"
                     (input)="applyFilters()"
                     class="form-control-custom"
                     [placeholder]="'EMPLOYEE.SEARCH_NAME_PLACEHOLDER' | translate">
            </div>
          </div>
          <div class="col-12 col-md-5">
            <label class="form-label small fw-bold">{{ 'EMPLOYEE.NUMBER' | translate }}</label>
            <div class="input-group">
              <span class="input-group-text">
                <mat-icon class="search-icon">badge</mat-icon>
              </span>
              <input type="text"
                     [(ngModel)]="searchNumber"
                     (input)="applyFilters()"
                     class="form-control-custom"
                     [placeholder]="'EMPLOYEE.SEARCH_NUMBER_PLACEHOLDER' | translate">
            </div>
          </div>
          <div class="col-12 col-md-2 d-flex align-items-end">
            <button mat-stroked-button (click)="resetFilters()" class="w-100 py-2 border-color-custom text-muted-custom">
              <mat-icon class="me-1">restart_alt</mat-icon>
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      <div class="mat-mdc-card overflow-hidden">
        @if (loading()) {
          <div class="d-flex justify-content-center align-items-center py-5">
            <mat-spinner diameter="40"></mat-spinner>
          </div>
        } @else {
          <div class="table-responsive">
            <table mat-table [dataSource]="dataSource" matSort class="w-100">

              <ng-container matColumnDef="employeeNumber">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ 'EMPLOYEE.NUMBER' | translate }}</th>
                <td mat-cell *matCellDef="let element" class="fw-bold">{{ element.employeeNumber }}</td>
              </ng-container>

              <ng-container matColumnDef="fullName">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ 'EMPLOYEE.NAME' | translate }}</th>
                <td mat-cell *matCellDef="let element">{{ element.fullName }}</td>
              </ng-container>

              <ng-container matColumnDef="qualification">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ 'EMPLOYEE.QUALIFICATION' | translate }}</th>
                <td mat-cell *matCellDef="let element">
                  <span class="badge badge-qual">{{ element.qualification?.name ?? element.qualification }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="birthDate">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ 'EMPLOYEE.BIRTH_DATE' | translate }}</th>
                <td mat-cell *matCellDef="let element">{{ element.birthDate | date:'dd/MM/yyyy' }}</td>
              </ng-container>
              <ng-container matColumnDef="totalLeaveDays">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ 'EMPLOYEE.TOTAL_LEAVE_DAYS' | translate }}</th>
                <td mat-cell *matCellDef="let element" class="text-center font-weight-bold">
                  <span class="badge badge-leave" [class.bg-warning-custom]="(element.totalLeaveDays ?? 0) > 20">
                    {{ element.totalLeaveDays ?? 0 }}
                  </span>
                </td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef class="text-center">{{ 'EMPLOYEE.ACTIONS' | translate }}</th>
                <td mat-cell *matCellDef="let element">
                  <div class="d-flex justify-content-center gap-1 align-items-center py-2 flex-wrap">
                    <button mat-icon-button [title]="'EMPLOYEE.VIEW' | translate" [routerLink]="['/employees', element.id]" class="btn-action btn-view">
                      <mat-icon>visibility</mat-icon>
                    </button>
                    <button mat-icon-button [title]="'EMPLOYEE.EDIT' | translate" [routerLink]="['/employees', element.id, 'edit']" class="btn-action btn-edit">
                      <mat-icon>edit</mat-icon>
                    </button>
                    <button mat-icon-button [title]="'EMPLOYEE.MANAGE_LEAVES' | translate" (click)="manageLeaves(element)" class="btn-action btn-leaves">
                      <mat-icon>date_range</mat-icon>
                    </button>
                    <button mat-icon-button [title]="'EMPLOYEE.PRINT' | translate" [routerLink]="['/employees', element.id, 'print']" class="btn-action btn-print">
                      <mat-icon>print</mat-icon>
                    </button>
                    <button mat-icon-button [title]="'EMPLOYEE.DELETE' | translate" (click)="deleteEmployee(element)" class="btn-action btn-delete">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="table-row-hover"></tr>

              <tr *matNoDataRow>
                <td class="mat-mdc-cell text-center py-5" colspan="6">
                  <mat-icon class="empty-state-icon text-muted mb-2 d-block mx-auto">sentiment_dissatisfied</mat-icon>
                  <span class="text-muted">{{ 'COMMON.NO_DATA' | translate }}</span>
                </td>
              </tr>
            </table>
          </div>

          <mat-paginator [pageSizeOptions]="[5, 10, 20]"
                         [pageSize]="5"
                         showFirstLastButtons
                         aria-label="Select page">
          </mat-paginator>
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
    .search-card {
      border: 1px solid var(--border-color) !important;
    }
    .search-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }
    .border-color-custom {
      border-color: var(--border-color) !important;
      border-radius: 8px !important;
    }
    .text-muted-custom {
      color: var(--text-secondary) !important;
    }
    .badge-qual {
      background-color: rgba(99, 102, 241, 0.08);
      color: var(--accent-color);
      padding: 6px 12px;
      border-radius: 6px;
      font-weight: 500;
    }
    .badge-leave {
      background-color: rgba(34, 197, 94, 0.08);
      color: var(--success-color);
      padding: 6px 12px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 0.9rem;
    }
    .bg-warning-custom {
      background-color: rgba(245, 158, 11, 0.08) !important;
      color: var(--warning-color) !important;
    }
    .table-row-hover:hover {
      background-color: rgba(0, 0, 0, 0.01) !important;
    }
    body.dark-theme .table-row-hover:hover {
      background-color: rgba(255, 255, 255, 0.01) !important;
    }
    .btn-action {
      transition: transform 0.2s, background-color 0.2s;
      width: 36px;
      height: 36px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .btn-action:hover { transform: scale(1.08); }
    .btn-view   { color: var(--accent-color) !important; }
    .btn-edit   { color: var(--warning-color) !important; }
    .btn-leaves { color: #818cf8 !important; }
    .btn-print  { color: var(--text-secondary) !important; }
    .btn-delete { color: var(--danger-color) !important; }
    .empty-state-icon {
      font-size: 36px;
      width: 36px;
      height: 36px;
    }
  `]
})
export class EmployeeListComponent implements OnInit {
  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);
  employeeService = inject(EmployeeService);

  // Setter-based ViewChild: fires whenever the element enters the DOM
  // (needed because @if(loading()) removes the table from DOM during load)
  @ViewChild(MatSort) set matSort(sort: MatSort) {
    if (sort) {
      this.dataSource.sort = sort;
    }
  }

  @ViewChild(MatPaginator) set matPaginator(paginator: MatPaginator) {
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }

  displayedColumns: string[] = ['employeeNumber', 'fullName', 'qualification', 'birthDate', 'totalLeaveDays', 'actions'];

  // Client-side data source
  dataSource = new MatTableDataSource<Employee>([]);
  loading = signal<boolean>(false);

  // Filter state
  searchName = '';
  searchNumber = '';

  ngOnInit() {
    // Custom filter predicate: match by fullName AND employeeNumber simultaneously
    this.dataSource.filterPredicate = (data: Employee, filter: string) => {
      const parsed = JSON.parse(filter);
      const nameMatch = parsed.name
        ? data.fullName.toLowerCase().includes(parsed.name.toLowerCase())
        : true;
      const numberMatch = parsed.number
        ? String(data.employeeNumber).includes(parsed.number)
        : true;
      return nameMatch && numberMatch;
    };

    // Custom sort accessor for nested qualification name
    this.dataSource.sortingDataAccessor = (item: Employee, property: string) => {
      switch (property) {
        case 'qualification':
          return (item.qualification as any)?.name ?? String(item.qualification ?? '');
        case 'totalLeaveDays':
          return item.totalLeaveDays ?? 0;
        case 'birthDate':
          return item.birthDate ?? '';
        case 'employeeNumber':
          return item.employeeNumber;
        case 'fullName':
          return item.fullName?.toLowerCase() ?? '';
        default:
          return (item as any)[property] ?? '';
      }
    };

    this.loadAllEmployees();
  }



  loadAllEmployees() {
    this.loading.set(true);
    // Fetch all records in one shot: page=1, pageSize=9999
    this.employeeService.getEmployees('', '', '', false, 1, 9999).subscribe({
      next: (res) => {
        this.dataSource.data = res.data;
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  applyFilters() {
    // Encode both filters as JSON so filterPredicate can parse them
    this.dataSource.filter = JSON.stringify({
      name: this.searchName.trim(),
      number: this.searchNumber.trim()
    });

    // Jump back to page 1 whenever a filter changes
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  resetFilters() {
    this.searchName = '';
    this.searchNumber = '';
    this.applyFilters();
  }

  manageLeaves(employee: Employee) {
    const dialogRef = this.dialog.open(LeaveDialogComponent, {
      width: '750px',
      disableClose: true,
      data: { employee }
    });

    dialogRef.afterClosed().subscribe(() => {
      // Refresh to pick up updated leave counts
      this.loadAllEmployees();
    });
  }

  deleteEmployee(employee: Employee) {
    Swal.fire({
      title: this.translate.instant('EMPLOYEE.CONFIRM_DELETE_TITLE'),
      text: this.translate.instant('EMPLOYEE.CONFIRM_DELETE_TEXT'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: this.translate.instant('EMPLOYEE.CONFIRM_DELETE_YES'),
      cancelButtonText: this.translate.instant('EMPLOYEE.CONFIRM_DELETE_NO')
    }).then((result) => {
      if (result.isConfirmed) {
        this.employeeService.deleteEmployee(employee.id).subscribe({
          next: () => {
            Swal.fire({
              title: this.translate.instant('EMPLOYEE.DELETED_SUCCESS'),
              icon: 'success',
              timer: 1500,
              showConfirmButton: false
            });
            this.loadAllEmployees();
          }
        });
      }
    });
  }
}
