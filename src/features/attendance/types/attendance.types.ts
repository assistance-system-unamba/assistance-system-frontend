export interface AttendanceLog {
    attendanceLogId: string;
    fingerprintReaderId: string;
    timestamp: string;
    status: 'PRESENT' | 'ABSENT' | 'LATE';
    participantId: string;
    participant?: {
      personalData: {
        name: string;
        lastName: string;
        dni: string;
        email: string;
        cellPhone: string;
      };
      faculty: string;
      career: string;
      type: 'student' | 'teacher' | 'guest';
    };
  }
  
  export interface CreateAttendanceLogDto {
    fingerprintReaderId: string;
    timestamp: string;
    status: 'PRESENT' | 'ABSENT' | 'LATE';
    participantId: string;
  }
  
  export interface AttendanceStats {
    totalEvents: number;
    presentToday: number;
    absentToday: number;
    lateToday: number;
  }
  
  export interface AttendanceChart {
    eventName: string;
    data: {
      time: string;
      count: number;
    }[];
  }
  
  export interface FingerprintReader {
    fingerprintReaderId: string;
    ip: string;
    deviceSeries: string;
    name: string;
    port: string;
    location: string;
    attendanceLogs?: AttendanceLog[];
  }