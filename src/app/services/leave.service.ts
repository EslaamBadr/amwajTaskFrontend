import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Leave, CreateLeaveDto } from '../models';

@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  private http = inject(HttpClient);

  getEmployeeLeaves(employeeId: number): Observable<Leave[]> {
    return this.http.get<Leave[]>(`${environment.apiUrl}/leaves/employee/${employeeId}`);
  }

  addLeave(dto: CreateLeaveDto): Observable<Leave> {
    return this.http.post<Leave>(`${environment.apiUrl}/leaves`, dto);
  }

  deleteLeave(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/leaves/${id}`);
  }
}
