export type UserRole = 'teacher' | 'parent';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  photoURL: string;
  classId?: string;
}

export interface Student {
  id: string;
  name: string;
  dob: string;
  gender: 'Nam' | 'Nữ';
  classId: string;
  photoURL?: string;
  parentId?: string;
}

export interface ActivityLog {
  id: string;
  classId: string;
  type: 'giờ học' | 'giờ chơi' | 'giờ ăn' | 'sức khỏe';
  description: string;
  mediaUrls: string[];
  timestamp: any;
}

export interface MealRecord {
  id: string;
  studentId: string;
  date: string;
  status: 'Ăn hết' | 'Ăn một nửa' | 'Ăn ít' | 'Không ăn';
  note?: string;
}

export interface HealthRecord {
  id: string;
  studentId: string;
  date: string;
  height: number;
  weight: number;
  note?: string;
}

export interface MenuItem {
  id: string;
  date: string;
  lunch: string;
  snack: string;
}
