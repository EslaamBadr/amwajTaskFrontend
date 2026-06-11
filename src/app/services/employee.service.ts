import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Employee, CreateEmployeeDto, UpdateEmployeeDto, PagedResult } from '../models';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private http = inject(HttpClient);

  employeesResult = signal<PagedResult<Employee> | null>(null);
  loading = signal<boolean>(false);

  getEmployees(
    nameQuery?: string,
    numberQuery?: string,
    sortBy?: string,
    isDescending = false,
    page = 1,
    pageSize = 5
  ): Observable<PagedResult<Employee>> {
    this.loading.set(true);
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString())
      .set('isDescending', isDescending.toString());

    if (nameQuery) params = params.set('name', nameQuery);
    if (numberQuery) params = params.set('number', numberQuery);
    if (sortBy) params = params.set('sortBy', sortBy);

    return this.http.get<PagedResult<Employee>>(`${environment.apiUrl}/employees`, { params }).pipe(
      tap({
        next: (result) => {
          this.employeesResult.set(result);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      })
    );
  }

  getEmployeeById(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${environment.apiUrl}/employees/${id}`);
  }

  createEmployee(dto: CreateEmployeeDto): Observable<Employee> {
    return this.http.post<Employee>(`${environment.apiUrl}/employees`, dto);
  }

  updateEmployee(id: number, dto: UpdateEmployeeDto): Observable<Employee> {
    return this.http.put<Employee>(`${environment.apiUrl}/employees/${id}`, dto);
  }

  deleteEmployee(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/employees/${id}`);
  }
}
