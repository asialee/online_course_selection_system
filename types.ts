// Enums
export enum Role {
  ADMIN = 'admin',
  TEACHER = 'teacher',
  STUDENT = 'student'
}

export enum CourseType {
  REQUIRED = '必修',
  ELECTIVE = '选修'
}

export enum ExamMode {
  EXAM = '考试',
  ASSESSMENT = '考查'
}

// Entities
export interface Admin {
  id: string;
  name: string;
  password?: string;
  tel: string;
  email: string;
}

export interface Student {
  id: string; // Student ID (学号)
  name: string;
  password?: string;
  jiguan: string; // Native place
  department: string;
  sex: string;
  mark: number; // Total credits
  tel: string;
  email: string;
}

export interface Teacher {
  id: string; // Teacher ID
  name: string;
  title: string;
  password?: string;
  tel: string;
  email: string;
  department?: string; // Additional field often needed
}

export interface Course {
  id: string; // Course ID
  name: string;
  mark: number; // Credits
  prepare: string; // Prerequisites
  department: string;
  character: string; // Type (Required/Elective)
  examode: string; // Exam mode
}

export interface ClassEntity {
  id: string; // Class ID (班级号)
  tea_id: string; // Teacher ID
  cour_id: string; // Course ID
  room_id: string;
  cour_time: string;
}

export interface Enrollment {
  id: string; // Student ID
  class_id: string; // Class ID
  accept: boolean; // Is approved
  score: string; // Total score
  pingshi: string; // Regular score
  shiyan: string; // Lab score
  qimo: string; // Final score
}

// Extended types for UI display
export interface ClassView extends ClassEntity {
  courseName: string;
  teacherName: string;
  credits: number;
  courseType: string;
}

export interface EnrollmentView extends Enrollment {
  studentName: string;
  courseName: string;
  className: string;
  credits: number;
}
