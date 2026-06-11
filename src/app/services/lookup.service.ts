import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LookupItem {
  id: number;
  name: string;
}

export interface CreateLookupDto {
  name: string;
}

@Injectable({
  providedIn: 'root'
})
export class LookupService {
  private http = inject(HttpClient);

  qualifications = signal<LookupItem[]>([]);
  leaveTypes = signal<LookupItem[]>([]);

  // Qualifications ───────────────────────────────────────────────────────────

  getQualifications(): Observable<LookupItem[]> {
    return this.http.get<LookupItem[]>(`${environment.apiUrl}/qualifications`).pipe(
      tap(items => this.qualifications.set(items))
    );
  }

  createQualification(dto: CreateLookupDto): Observable<LookupItem> {
    return this.http.post<LookupItem>(`${environment.apiUrl}/qualifications`, dto);
  }

  updateQualification(id: number, dto: CreateLookupDto): Observable<LookupItem> {
    return this.http.put<LookupItem>(`${environment.apiUrl}/qualifications/${id}`, dto);
  }

  deleteQualification(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/qualifications/${id}`);
  }

  // Leave Types ──────────────────────────────────────────────────────────────

  getLeaveTypes(): Observable<LookupItem[]> {
    return this.http.get<LookupItem[]>(`${environment.apiUrl}/leavetypes`).pipe(
      tap(items => this.leaveTypes.set(items))
    );
  }

  createLeaveType(dto: CreateLookupDto): Observable<LookupItem> {
    return this.http.post<LookupItem>(`${environment.apiUrl}/leavetypes`, dto);
  }

  updateLeaveType(id: number, dto: CreateLookupDto): Observable<LookupItem> {
    return this.http.put<LookupItem>(`${environment.apiUrl}/leavetypes/${id}`, dto);
  }

  deleteLeaveType(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/leavetypes/${id}`);
  }
}
