import React, { useState, useEffect } from 'react';
import { db } from '../services/storage';
import { Student, ClassView, Enrollment, EnrollmentView } from '../types';
import { BookOpen, CheckCircle, User, Save } from 'lucide-react';

interface Props {
  user: Student;
  onUpdateUser: (u: Student) => void;
}

export const StudentDashboard: React.FC<Props> = ({ user, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState<'select' | 'grades' | 'profile'>('select');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">欢迎, {user.name}</h1>
      
      <div className="grid grid-cols-3 gap-4 mb-6">
        <button onClick={() => setActiveTab('select')} className={`p-4 rounded-lg shadow-sm border transition-all ${activeTab === 'select' ? 'bg-blue-50 border-blue-500' : 'bg-white border-gray-200 hover:shadow-md'}`}>
            <div className="flex items-center gap-3">
                <BookOpen className="text-blue-500" />
                <div className="text-left"><p className="font-semibold text-gray-800">在线选课</p><p className="text-xs text-gray-500">选择新课程</p></div>
            </div>
        </button>
        <button onClick={() => setActiveTab('grades')} className={`p-4 rounded-lg shadow-sm border transition-all ${activeTab === 'grades' ? 'bg-blue-50 border-blue-500' : 'bg-white border-gray-200 hover:shadow-md'}`}>
            <div className="flex items-center gap-3">
                <CheckCircle className="text-green-500" />
                <div className="text-left"><p className="font-semibold text-gray-800">我的成绩</p><p className="text-xs text-gray-500">查看学习进度</p></div>
            </div>
        </button>
        <button onClick={() => setActiveTab('profile')} className={`p-4 rounded-lg shadow-sm border transition-all ${activeTab === 'profile' ? 'bg-blue-50 border-blue-500' : 'bg-white border-gray-200 hover:shadow-md'}`}>
            <div className="flex items-center gap-3">
                <User className="text-purple-500" />
                <div className="text-left"><p className="font-semibold text-gray-800">个人信息</p><p className="text-xs text-gray-500">修改资料</p></div>
            </div>
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        {activeTab === 'select' && <CourseSelection user={user} />}
        {activeTab === 'grades' && <GradeView user={user} />}
        {activeTab === 'profile' && <StudentProfile user={user} onUpdate={onUpdateUser} />}
      </div>
    </div>
  );
};

const CourseSelection: React.FC<{user: Student}> = ({user}) => {
    const [availableClasses, setAvailableClasses] = useState<ClassView[]>([]);
    const [myEnrollments, setMyEnrollments] = useState<Enrollment[]>([]);

    const loadData = () => {
        const classes = db.getClasses();
        const courses = db.getCourses();
        const teachers = db.getTeachers();
        const enrollments = db.getEnrollments();

        const viewData: ClassView[] = classes.map(cls => {
            const course = courses.find(c => c.id === cls.cour_id);
            const teacher = teachers.find(t => t.id === cls.tea_id);
            return {
                ...cls,
                courseName: course?.name || 'Unknown',
                teacherName: teacher?.name || 'Unknown',
                credits: course?.mark || 0,
                courseType: course?.character || ''
            };
        });

        setAvailableClasses(viewData);
        setMyEnrollments(enrollments.filter(e => e.id === user.id));
    };

    useEffect(loadData, [user.id]);

    const handleEnroll = (classId: string) => {
        const enrollment: Enrollment = {
            id: user.id,
            class_id: classId,
            accept: false, // Requires teacher approval
            score: '',
            pingshi: '',
            shiyan: '',
            qimo: ''
        };
        db.addEnrollment(enrollment);
        alert('选课申请已提交，等待教师审核。');
        loadData();
    };

    const isEnrolled = (classId: string) => myEnrollments.some(e => e.class_id === classId);

    return (
        <div>
            <h2 className="text-xl font-semibold mb-4">可选课程</h2>
            <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">课程名</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">教师</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">时间</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">教室</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">学分</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                {availableClasses.map(c => {
                    const enrolled = isEnrolled(c.id);
                    return (
                        <tr key={c.id}>
                            <td className="px-4 py-3">{c.courseName}</td>
                            <td className="px-4 py-3">{c.teacherName}</td>
                            <td className="px-4 py-3">{c.cour_time}</td>
                            <td className="px-4 py-3">{c.room_id}</td>
                            <td className="px-4 py-3">{c.credits}</td>
                            <td className="px-4 py-3">
                                {enrolled ? (
                                    <span className="text-gray-500 font-medium">已选</span>
                                ) : (
                                    <button onClick={() => handleEnroll(c.id)} className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">选课</button>
                                )}
                            </td>
                        </tr>
                    );
                })}
                </tbody>
            </table>
            </div>
        </div>
    );
};

const GradeView: React.FC<{user: Student}> = ({user}) => {
    const [grades, setGrades] = useState<EnrollmentView[]>([]);
    const [totalCredits, setTotalCredits] = useState(0);

    useEffect(() => {
        const enrollments = db.getEnrollments().filter(e => e.id === user.id);
        const classes = db.getClasses();
        const courses = db.getCourses();

        let creditSum = 0;
        const gradeData = enrollments.map(e => {
            const cls = classes.find(c => c.id === e.class_id);
            const course = courses.find(c => c.id === cls?.cour_id);
            // Count credit if there is a total score and it's not a fail
            if (e.score && parseInt(e.score) >= 60 && course) { 
                creditSum += course.mark;
            }
            return {
                ...e,
                studentName: user.name,
                courseName: course?.name || '',
                className: cls?.id || '',
                credits: course?.mark || 0
            };
        });
        setGrades(gradeData);
        setTotalCredits(creditSum);
    }, [user.id, user.name]);

    return (
        <div>
            <div className="flex justify-between items-end mb-4">
                <h2 className="text-xl font-semibold">成绩单</h2>
                <div className="text-lg text-blue-800 bg-blue-100 px-4 py-1 rounded-full">总学分: <strong>{totalCredits}</strong></div>
            </div>
             <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">课程</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">平时</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">实验</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">期末</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">总评</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                {grades.map(g => (
                    <tr key={g.class_id}>
                        <td className="px-4 py-3">{g.courseName}</td>
                        <td className="px-4 py-3">{g.pingshi || '-'}</td>
                        <td className="px-4 py-3">{g.shiyan || '-'}</td>
                        <td className="px-4 py-3">{g.qimo || '-'}</td>
                        <td className="px-4 py-3 font-semibold text-blue-600">{g.score || '暂无'}</td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>
        </div>
    );
};

const StudentProfile: React.FC<{user: Student, onUpdate: (u: Student) => void}> = ({user, onUpdate}) => {
    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const updatedUser: Student = {
            ...user,
            tel: formData.get('tel') as string,
            email: formData.get('email') as string,
            password: formData.get('password') as string,
        };
        db.updateStudent(updatedUser);
        onUpdate(updatedUser);
        alert('信息修改成功!');
    };

    return (
        <div className="max-w-xl">
            <h2 className="text-xl font-semibold mb-6">修改信息</h2>
            <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-700">学号</label>
                        <input disabled value={user.id} className="mt-1 block w-full bg-gray-100 border border-gray-300 rounded-md p-2 text-gray-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">姓名</label>
                        <input disabled value={user.name} className="mt-1 block w-full bg-gray-100 border border-gray-300 rounded-md p-2 text-gray-500" />
                    </div>
                </div>
               
                <div>
                    <label className="block text-sm font-medium text-gray-700">系别</label>
                    <input disabled value={user.department} className="mt-1 block w-full bg-gray-100 border border-gray-300 rounded-md p-2 text-gray-500" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">电话</label>
                    <input name="tel" defaultValue={user.tel} required className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">邮箱</label>
                    <input name="email" type="email" defaultValue={user.email} required className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">密码</label>
                    <input name="password" type="password" defaultValue={user.password} required className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>

                <div className="pt-4">
                    <button type="submit" className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors">
                        <Save size={18} /> 保存修改
                    </button>
                </div>
            </form>
        </div>
    );
};