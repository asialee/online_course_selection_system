import React, { useState, useEffect } from 'react';
import { db } from '../services/storage';
import { Teacher, EnrollmentView, ClassEntity } from '../types';
import { Check, X, ClipboardCheck, Edit3, Save } from 'lucide-react';

interface Props {
  user: Teacher;
}

export const TeacherDashboard: React.FC<Props> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'audit' | 'grades'>('audit');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">教师工作台 - {user.name}</h1>

      <div className="flex space-x-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('audit')}
          className={`flex items-center gap-2 py-2 px-4 font-medium transition-colors ${
            activeTab === 'audit' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <ClipboardCheck size={18} /> 选课审核
        </button>
        <button
          onClick={() => setActiveTab('grades')}
          className={`flex items-center gap-2 py-2 px-4 font-medium transition-colors ${
            activeTab === 'grades' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Edit3 size={18} /> 成绩录入
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        {activeTab === 'audit' && <EnrollmentAudit user={user} />}
        {activeTab === 'grades' && <GradeEntry user={user} />}
      </div>
    </div>
  );
};

// --- Sub Components ---

const EnrollmentAudit: React.FC<{ user: Teacher }> = ({ user }) => {
  const [pendingEnrollments, setPendingEnrollments] = useState<EnrollmentView[]>([]);

  const loadData = () => {
    const classes = db.getClasses().filter(c => c.tea_id === user.id);
    const classIds = classes.map(c => c.id);
    const enrollments = db.getEnrollments().filter(e => classIds.includes(e.class_id) && !e.accept);
    const students = db.getStudents();
    const courses = db.getCourses();

    const viewData = enrollments.map(e => {
        const cls = classes.find(c => c.id === e.class_id);
        const course = courses.find(c => c.id === cls?.cour_id);
        const student = students.find(s => s.id === e.id);
        return {
            ...e,
            studentName: student?.name || e.id,
            courseName: course?.name || 'Unknown',
            className: cls?.id || '',
            credits: 0 // Not needed for audit
        };
    });
    setPendingEnrollments(viewData);
  };

  useEffect(loadData, [user.id]);

  const handleApprove = (e: EnrollmentView) => {
      db.updateEnrollment({ ...e, accept: true });
      loadData();
  };

  const handleReject = (e: EnrollmentView) => {
      if(confirm(`拒绝 ${e.studentName} 的选课申请?`)) {
          db.deleteEnrollment(e.id, e.class_id);
          loadData();
      }
  };

  return (
    <div>
        <h2 className="text-xl font-semibold mb-4">待审核列表</h2>
        {pendingEnrollments.length === 0 ? (
            <p className="text-gray-500 italic">暂无待审核记录。</p>
        ) : (
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">学生姓名</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">课程</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">学号</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {pendingEnrollments.map(e => (
                            <tr key={`${e.id}-${e.class_id}`}>
                                <td className="px-6 py-4">{e.studentName}</td>
                                <td className="px-6 py-4">{e.courseName}</td>
                                <td className="px-6 py-4">{e.id}</td>
                                <td className="px-6 py-4 flex gap-3">
                                    <button onClick={() => handleApprove(e)} className="text-green-600 hover:text-green-800 flex items-center gap-1"><Check size={18}/> 同意</button>
                                    <button onClick={() => handleReject(e)} className="text-red-600 hover:text-red-800 flex items-center gap-1"><X size={18}/> 拒绝</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
    </div>
  );
};

const GradeEntry: React.FC<{ user: Teacher }> = ({ user }) => {
    const [classes, setClasses] = useState<ClassEntity[]>([]);
    const [selectedClassId, setSelectedClassId] = useState<string>('');
    const [students, setStudents] = useState<EnrollmentView[]>([]);

    useEffect(() => {
        const myClasses = db.getClasses().filter(c => c.tea_id === user.id);
        setClasses(myClasses);
        if (myClasses.length > 0) setSelectedClassId(myClasses[0].id);
    }, [user.id]);

    useEffect(() => {
        if (!selectedClassId) return;
        
        const enrollments = db.getEnrollments().filter(e => e.class_id === selectedClassId && e.accept);
        const allStudents = db.getStudents();
        const courses = db.getCourses();
        const currentClass = classes.find(c => c.id === selectedClassId);
        const course = courses.find(c => c.id === currentClass?.cour_id);

        setStudents(enrollments.map(e => ({
            ...e,
            studentName: allStudents.find(s => s.id === e.id)?.name || e.id,
            courseName: course?.name || '',
            className: selectedClassId,
            credits: 0
        })));
    }, [selectedClassId, classes]);

    const handleScoreChange = (studentId: string, field: keyof EnrollmentView, value: string) => {
        setStudents(prev => prev.map(s => s.id === studentId ? { ...s, [field]: value } : s));
    };

    const handleSaveRow = (student: EnrollmentView) => {
        // Calculate Total Score simply for now: 30% Regular + 20% Lab + 50% Final
        const reg = parseFloat(student.pingshi) || 0;
        const lab = parseFloat(student.shiyan) || 0;
        const final = parseFloat(student.qimo) || 0;
        const total = Math.round(reg * 0.3 + lab * 0.2 + final * 0.5);

        const updatedEnrollment: EnrollmentView = {
            ...student,
            score: total.toString()
        };

        db.updateEnrollment(updatedEnrollment);
        // Update local state to show calculated total
        setStudents(prev => prev.map(s => s.id === student.id ? updatedEnrollment : s));
        alert(`${student.studentName} 的成绩已保存`);
    };

    return (
        <div>
            <div className="mb-6 flex items-center gap-4">
                <label className="font-medium text-gray-700">选择班级:</label>
                <select 
                    value={selectedClassId} 
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    className="border border-gray-300 rounded-md p-2 w-64"
                >
                    {classes.map(c => {
                         const courseName = db.getCourses().find(course => course.id === c.cour_id)?.name;
                         return <option key={c.id} value={c.id}>{courseName} (班级号: {c.id})</option>
                    })}
                </select>
            </div>

            {students.length === 0 ? (
                <p className="text-gray-500 italic">该班级暂无学生选课。</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">学生</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">平时 (30%)</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">实验 (20%)</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">期末 (50%)</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">总评</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {students.map(s => (
                                <tr key={s.id}>
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-gray-900">{s.studentName}</div>
                                        <div className="text-xs text-gray-500">{s.id}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <input 
                                            type="number" 
                                            className="border rounded p-1 w-20"
                                            value={s.pingshi} 
                                            onChange={(e) => handleScoreChange(s.id, 'pingshi', e.target.value)}
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <input 
                                            type="number" 
                                            className="border rounded p-1 w-20"
                                            value={s.shiyan} 
                                            onChange={(e) => handleScoreChange(s.id, 'shiyan', e.target.value)}
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <input 
                                            type="number" 
                                            className="border rounded p-1 w-20"
                                            value={s.qimo} 
                                            onChange={(e) => handleScoreChange(s.id, 'qimo', e.target.value)}
                                        />
                                    </td>
                                    <td className="px-4 py-3 font-bold text-gray-700">
                                        {s.score || '-'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <button onClick={() => handleSaveRow(s)} className="text-blue-600 hover:text-blue-800">
                                            <Save size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};