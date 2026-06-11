export interface Qualification {
  id: number;
  name: string;
}

export interface LeaveType {
  id: number;
  name: string;
}

export interface Employee {
  id: number;
  employeeNumber: number;
  fullName: string;
  birthDate: string;
  qualificationId: number;
  qualification: Qualification;
  totalLeaveDays?: number;
}

export interface CreateEmployeeDto {
  employeeNumber: number;
  fullName: string;
  birthDate: string;
  qualificationId: number;
}

export interface UpdateEmployeeDto {
  fullName: string;
  birthDate: string;
  qualificationId: number;
}

export interface Leave {
  id: number;
  employeeId: number;
  employeeName?: string;
  leaveTypeId: number;
  leaveTypeName?: string;
  leaveType?: any;
  startDate: string;
  duration: number;
}

export interface CreateLeaveDto {
  employeeId: number;
  leaveTypeId: number;
  startDate: string;
  duration: number;
}

export interface PagedResult<T> {
  data: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages?: number;
}
