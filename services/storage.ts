import { 
  Admin, 
  Student, 
  Teacher, 
  Course, 
  ClassEntity, 
  Enrollment,
  Role
} from '../types';

const STORAGE_KEYS = {
  ADMINS: 'ocss_admins',
  STUDENTS: 'ocss_students',
  TEACHERS: 'ocss_teachers',
  COURSES: 'ocss_courses',
  CLASSES: 'ocss_classes',
  ENROLLMENTS: 'ocss_enrollments',
  INIT: 'ocss_initialized'
};

// Initial Mock Data from Design Document
const initialAdmins: Admin[] = [
  { id: 'admin', name: '系统管理员', password: 'password', tel: '13800000000', email: 'admin@school.edu' }
];

const initialStudents: Student[] = [
  { id: '51251001', name: '石全', password: 'password', jiguan: '安徽', department: '计算机系', sex: '男', mark: 0, tel: '13900000001', email: 'shi@stu.edu' },
  { id: '51251002', name: '石超', password: 'password', jiguan: '安徽', department: '计算机系', sex: '男', mark: 0, tel: '13900000002', email: 'chao@stu.edu' },
  { id: '51251003', name: '吴伟', password: 'password', jiguan: '安徽', department: '计算机系', sex: '男', mark: 0, tel: '13900000003', email: 'wu@stu.edu' },
];

const initialTeachers: Teacher[] = [
  { id: '001', name: '刘士喜', title: '讲师', password: 'password', tel: '13700000001', email: 'liu@tea.edu', department: '计算机系' },
  { id: '002', name: '王正明', title: '讲师', password: 'password', tel: '13700000002', email: 'wang@tea.edu', department: '计算机系' },
  { id: '003', name: '王静', title: '讲师', password: 'password', tel: '13700000003', email: 'wj@tea.edu', department: '计算机系' },
  { id: '004', name: '黄婉玲', title: '讲师', password: 'password', tel: '13700000004', email: 'huang@tea.edu', department: '计算机系' },
];

const initialCourses: Course[] = [
  { id: '1107004', name: '操作系统', mark: 4, prepare: '无', department: '计算机系', character: '必修', examode: '考试' },
  { id: '1212103', name: '高级语言程序设计', mark: 4, prepare: '无', department: '计算机系', character: '必修', examode: '考试' },
  { id: '1212105', name: '电工电子技术', mark: 3, prepare: '无', department: '计算机系', character: '必修', examode: '考试' },
  { id: '1412102', name: '电子商务', mark: 2, prepare: '无', department: '计算机系', character: '选修', examode: '考查' },
  { id: '1412103', name: '多媒体技术', mark: 2, prepare: '无', department: '计算机系', character: '选修', examode: '考查' },
];

const initialClasses: ClassEntity[] = [
  { id: '000', tea_id: '001', cour_id: '1107004', room_id: '1001', cour_time: '周三第3节' },
  { id: '001', tea_id: '002', cour_id: '1212103', room_id: '1002', cour_time: '周一第2节' },
  { id: '002', tea_id: '003', cour_id: '1212105', room_id: '1005', cour_time: '周二第3节' },
  { id: '003', tea_id: '004', cour_id: '1107004', room_id: '1006', cour_time: '周四第1节' },
];

const initialEnrollments: Enrollment[] = [];

// Initialize DB
const initDB = () => {
  if (!localStorage.getItem(STORAGE_KEYS.INIT)) {
    localStorage.setItem(STORAGE_KEYS.ADMINS, JSON.stringify(initialAdmins));
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(initialStudents));
    localStorage.setItem(STORAGE_KEYS.TEACHERS, JSON.stringify(initialTeachers));
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(initialCourses));
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(initialClasses));
    localStorage.setItem(STORAGE_KEYS.ENROLLMENTS, JSON.stringify(initialEnrollments));
    localStorage.setItem(STORAGE_KEYS.INIT, 'true');
  }
};

initDB();

// Helper to get list
const getList = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

// Helper to save list
const saveList = <T>(key: string, list: T[]) => {
  localStorage.setItem(key, JSON.stringify(list));
};

export const db = {
  // Admins
  getAdmins: () => getList<Admin>(STORAGE_KEYS.ADMINS),
  
  // Students
  getStudents: () => getList<Student>(STORAGE_KEYS.STUDENTS),
  addStudent: (student: Student) => {
    const list = getList<Student>(STORAGE_KEYS.STUDENTS);
    list.push(student);
    saveList(STORAGE_KEYS.STUDENTS, list);
  },
  updateStudent: (student: Student) => {
    let list = getList<Student>(STORAGE_KEYS.STUDENTS);
    list = list.map(s => s.id === student.id ? student : s);
    saveList(STORAGE_KEYS.STUDENTS, list);
  },
  deleteStudent: (id: string) => {
    let list = getList<Student>(STORAGE_KEYS.STUDENTS);
    list = list.filter(s => s.id !== id);
    saveList(STORAGE_KEYS.STUDENTS, list);
  },

  // Teachers
  getTeachers: () => getList<Teacher>(STORAGE_KEYS.TEACHERS),
  addTeacher: (teacher: Teacher) => {
    const list = getList<Teacher>(STORAGE_KEYS.TEACHERS);
    list.push(teacher);
    saveList(STORAGE_KEYS.TEACHERS, list);
  },
  updateTeacher: (teacher: Teacher) => {
    let list = getList<Teacher>(STORAGE_KEYS.TEACHERS);
    list = list.map(t => t.id === teacher.id ? teacher : t);
    saveList(STORAGE_KEYS.TEACHERS, list);
  },
  deleteTeacher: (id: string) => {
    let list = getList<Teacher>(STORAGE_KEYS.TEACHERS);
    list = list.filter(t => t.id !== id);
    saveList(STORAGE_KEYS.TEACHERS, list);
  },

  // Courses
  getCourses: () => getList<Course>(STORAGE_KEYS.COURSES),
  addCourse: (course: Course) => {
    const list = getList<Course>(STORAGE_KEYS.COURSES);
    list.push(course);
    saveList(STORAGE_KEYS.COURSES, list);
  },
  updateCourse: (course: Course) => {
    let list = getList<Course>(STORAGE_KEYS.COURSES);
    list = list.map(c => c.id === course.id ? course : c);
    saveList(STORAGE_KEYS.COURSES, list);
  },
  deleteCourse: (id: string) => {
    let list = getList<Course>(STORAGE_KEYS.COURSES);
    list = list.filter(c => c.id !== id);
    saveList(STORAGE_KEYS.COURSES, list);
  },

  // Classes
  getClasses: () => getList<ClassEntity>(STORAGE_KEYS.CLASSES),
  addClass: (cls: ClassEntity) => {
    const list = getList<ClassEntity>(STORAGE_KEYS.CLASSES);
    list.push(cls);
    saveList(STORAGE_KEYS.CLASSES, list);
  },
  updateClass: (cls: ClassEntity) => {
    let list = getList<ClassEntity>(STORAGE_KEYS.CLASSES);
    list = list.map(c => c.id === cls.id ? cls : c);
    saveList(STORAGE_KEYS.CLASSES, list);
  },
  deleteClass: (id: string) => {
    let list = getList<ClassEntity>(STORAGE_KEYS.CLASSES);
    list = list.filter(c => c.id !== id);
    saveList(STORAGE_KEYS.CLASSES, list);
  },

  // Enrollments
  getEnrollments: () => getList<Enrollment>(STORAGE_KEYS.ENROLLMENTS),
  addEnrollment: (enrollment: Enrollment) => {
    const list = getList<Enrollment>(STORAGE_KEYS.ENROLLMENTS);
    // Check if already enrolled
    const exists = list.find(e => e.id === enrollment.id && e.class_id === enrollment.class_id);
    if (!exists) {
      list.push(enrollment);
      saveList(STORAGE_KEYS.ENROLLMENTS, list);
    }
  },
  updateEnrollment: (enrollment: Enrollment) => {
    let list = getList<Enrollment>(STORAGE_KEYS.ENROLLMENTS);
    list = list.map(e => (e.id === enrollment.id && e.class_id === enrollment.class_id) ? enrollment : e);
    saveList(STORAGE_KEYS.ENROLLMENTS, list);
  },
  deleteEnrollment: (studentId: string, classId: string) => {
    let list = getList<Enrollment>(STORAGE_KEYS.ENROLLMENTS);
    list = list.filter(e => !(e.id === studentId && e.class_id === classId));
    saveList(STORAGE_KEYS.ENROLLMENTS, list);
  },

  // Auth Mock
  login: (id: string, password: string, role: Role): any | null => {
    if (role === Role.ADMIN) {
        const admins = getList<Admin>(STORAGE_KEYS.ADMINS);
        return admins.find(a => a.id === id && a.password === password) || null;
    } else if (role === Role.STUDENT) {
        const students = getList<Student>(STORAGE_KEYS.STUDENTS);
        return students.find(s => s.id === id && s.password === password) || null;
    } else if (role === Role.TEACHER) {
        const teachers = getList<Teacher>(STORAGE_KEYS.TEACHERS);
        return teachers.find(t => t.id === id && t.password === password) || null;
    }
    return null;
  }
};