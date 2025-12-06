import React, { useState, useEffect } from 'react';
import { db } from '../services/storage';
import { Student, Teacher, Course } from '../types';
import Modal from '../components/Modal';
import { Plus, Edit, Trash2 } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'students' | 'teachers' | 'courses'>('students');

  const tabs = [
    { id: 'students', label: '学生管理' },
    { id: 'teachers', label: '教师管理' },
    { id: 'courses', label: '课程管理' }
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">系统管理后台</h1>
      
      {/* Tabs */}
      <div className="flex space-x-4 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`py-2 px-4 font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        {activeTab === 'students' && <StudentManager />}
        {activeTab === 'teachers' && <TeacherManager />}
        {activeTab === 'courses' && <CourseManager />}
      </div>
    </div>
  );
};

// --- Sub Components ---

const StudentManager = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const loadData = () => setStudents(db.getStudents());
  useEffect(loadData, []);

  const handleDelete = (id: string) => {
    if (confirm('确定要删除该学生吗？')) {
      db.deleteStudent(id);
      loadData();
    }
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const student: Student = {
      id: formData.get('id') as string,
      name: formData.get('name') as string,
      sex: formData.get('sex') as string,
      jiguan: formData.get('jiguan') as string,
      department: formData.get('department') as string,
      tel: formData.get('tel') as string,
      email: formData.get('email') as string,
      password: editingStudent ? editingStudent.password : 'password', // Default password
      mark: editingStudent ? editingStudent.mark : 0
    };

    if (editingStudent) {
      db.updateStudent(student);
    } else {
      // Check duplicate ID
      if (students.find(s => s.id === student.id)) {
        alert('该学号已存在');
        return;
      }
      db.addStudent(student);
    }
    setIsModalOpen(false);
    setEditingStudent(null);
    loadData();
  };

  return (
    <div>
      <div className="flex justify-between mb-4">
        <h2 className="text-xl font-semibold">学生列表</h2>
        <button
          onClick={() => { setEditingStudent(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          <Plus size={16} /> 添加学生
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">学号</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">姓名</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">系别</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">联系方式</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {students.map(s => (
              <tr key={s.id}>
                <td className="px-6 py-4 whitespace-nowrap">{s.id}</td>
                <td className="px-6 py-4 whitespace-nowrap">{s.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{s.department}</td>
                <td className="px-6 py-4 whitespace-nowrap">{s.tel}</td>
                <td className="px-6 py-4 whitespace-nowrap flex gap-2">
                  <button onClick={() => { setEditingStudent(s); setIsModalOpen(true); }} className="text-blue-600 hover:text-blue-800"><Edit size={16} /></button>
                  <button onClick={() => handleDelete(s.id)} className="text-red-600 hover:text-red-800"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingStudent ? "编辑学生" : "添加学生"}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">学号</label>
            <input name="id" defaultValue={editingStudent?.id} readOnly={!!editingStudent} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">姓名</label>
            <input name="name" defaultValue={editingStudent?.name} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
              <label className="block text-sm font-medium text-gray-700">性别</label>
              <select name="sex" defaultValue={editingStudent?.sex || '男'} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                <option value="男">男</option>
                <option value="女">女</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">籍贯</label>
              <input name="jiguan" defaultValue={editingStudent?.jiguan} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">系别</label>
            <input name="department" defaultValue={editingStudent?.department} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">电话</label>
            <input name="tel" defaultValue={editingStudent?.tel} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">邮箱</label>
            <input name="email" type="email" defaultValue={editingStudent?.email} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
          </div>
          <div className="flex justify-end pt-4">
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">保存</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

const TeacherManager = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);

  const loadData = () => setTeachers(db.getTeachers());
  useEffect(loadData, []);

  const handleDelete = (id: string) => {
    if (confirm('确定要删除该教师吗？')) {
      db.deleteTeacher(id);
      loadData();
    }
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const teacher: Teacher = {
      id: formData.get('id') as string,
      name: formData.get('name') as string,
      title: formData.get('title') as string,
      department: formData.get('department') as string,
      tel: formData.get('tel') as string,
      email: formData.get('email') as string,
      password: editingTeacher ? editingTeacher.password : 'password',
    };

    if (editingTeacher) db.updateTeacher(teacher);
    else {
      if (teachers.find(t => t.id === teacher.id)) return alert('该工号已存在');
      db.addTeacher(teacher);
    }
    setIsModalOpen(false);
    setEditingTeacher(null);
    loadData();
  };

  return (
    <div>
      <div className="flex justify-between mb-4">
        <h2 className="text-xl font-semibold">教师列表</h2>
        <button onClick={() => { setEditingTeacher(null); setIsModalOpen(true); }} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"><Plus size={16}/> 添加教师</button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">工号</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">姓名</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">职称</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">系别</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {teachers.map(t => (
              <tr key={t.id}>
                <td className="px-6 py-4 whitespace-nowrap">{t.id}</td>
                <td className="px-6 py-4 whitespace-nowrap">{t.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{t.title}</td>
                <td className="px-6 py-4 whitespace-nowrap">{t.department}</td>
                <td className="px-6 py-4 whitespace-nowrap flex gap-2">
                  <button onClick={() => { setEditingTeacher(t); setIsModalOpen(true); }} className="text-blue-600 hover:text-blue-800"><Edit size={16}/></button>
                  <button onClick={() => handleDelete(t.id)} className="text-red-600 hover:text-red-800"><Trash2 size={16}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingTeacher ? "编辑教师" : "添加教师"}>
        <form onSubmit={handleSave} className="space-y-4">
           <div><label className="text-sm font-medium text-gray-700">工号</label><input name="id" defaultValue={editingTeacher?.id} readOnly={!!editingTeacher} required className="mt-1 block w-full border border-gray-300 rounded-md p-2"/></div>
           <div><label className="text-sm font-medium text-gray-700">姓名</label><input name="name" defaultValue={editingTeacher?.name} required className="mt-1 block w-full border border-gray-300 rounded-md p-2"/></div>
           <div><label className="text-sm font-medium text-gray-700">职称</label><input name="title" defaultValue={editingTeacher?.title} className="mt-1 block w-full border border-gray-300 rounded-md p-2"/></div>
           <div><label className="text-sm font-medium text-gray-700">系别</label><input name="department" defaultValue={editingTeacher?.department} className="mt-1 block w-full border border-gray-300 rounded-md p-2"/></div>
           <div><label className="text-sm font-medium text-gray-700">邮箱</label><input name="email" type="email" defaultValue={editingTeacher?.email} className="mt-1 block w-full border border-gray-300 rounded-md p-2"/></div>
           <div><label className="text-sm font-medium text-gray-700">电话</label><input name="tel" defaultValue={editingTeacher?.tel} className="mt-1 block w-full border border-gray-300 rounded-md p-2"/></div>
           <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">保存</button>
        </form>
      </Modal>
    </div>
  );
};

const CourseManager = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const loadData = () => setCourses(db.getCourses());
  useEffect(loadData, []);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const course: Course = {
        id: formData.get('id') as string,
        name: formData.get('name') as string,
        mark: parseInt(formData.get('mark') as string),
        prepare: formData.get('prepare') as string || '无',
        department: formData.get('department') as string,
        character: formData.get('character') as string,
        examode: formData.get('examode') as string
    };
    if (editingCourse) db.updateCourse(course);
    else {
        if (courses.find(c => c.id === course.id)) return alert('课程号已存在');
        db.addCourse(course);
    }
    setIsModalOpen(false);
    setEditingCourse(null);
    loadData();
  };

  return (
    <div>
        <div className="flex justify-between mb-4">
            <h2 className="text-xl font-semibold">课程列表</h2>
            <button onClick={() => { setEditingCourse(null); setIsModalOpen(true); }} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"><Plus size={16}/> 添加课程</button>
        </div>
        <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
            <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">课程号</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">课程名</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">学分</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">性质</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
            {courses.map(c => (
                <tr key={c.id}>
                <td className="px-6 py-4 whitespace-nowrap">{c.id}</td>
                <td className="px-6 py-4 whitespace-nowrap">{c.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{c.mark}</td>
                <td className="px-6 py-4 whitespace-nowrap">{c.character}</td>
                <td className="px-6 py-4 whitespace-nowrap flex gap-2">
                    <button onClick={() => { setEditingCourse(c); setIsModalOpen(true); }} className="text-blue-600 hover:text-blue-800"><Edit size={16}/></button>
                    <button onClick={() => { if(confirm('确定删除吗？')) { db.deleteCourse(c.id); loadData(); }}} className="text-red-600 hover:text-red-800"><Trash2 size={16}/></button>
                </td>
                </tr>
            ))}
            </tbody>
        </table>
        </div>
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingCourse ? "编辑课程" : "添加课程"}>
            <form onSubmit={handleSave} className="space-y-4">
                <div><label className="text-sm font-medium text-gray-700">课程号</label><input name="id" defaultValue={editingCourse?.id} readOnly={!!editingCourse} required className="mt-1 block w-full border border-gray-300 rounded-md p-2"/></div>
                <div><label className="text-sm font-medium text-gray-700">课程名</label><input name="name" defaultValue={editingCourse?.name} required className="mt-1 block w-full border border-gray-300 rounded-md p-2"/></div>
                <div className="grid grid-cols-2 gap-4">
                    <div><label className="text-sm font-medium text-gray-700">学分</label><input name="mark" type="number" defaultValue={editingCourse?.mark} required className="mt-1 block w-full border border-gray-300 rounded-md p-2"/></div>
                    <div><label className="text-sm font-medium text-gray-700">系别</label><input name="department" defaultValue={editingCourse?.department} className="mt-1 block w-full border border-gray-300 rounded-md p-2"/></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div><label className="text-sm font-medium text-gray-700">性质</label><select name="character" defaultValue={editingCourse?.character} className="mt-1 block w-full border border-gray-300 rounded-md p-2"><option value="必修">必修</option><option value="选修">选修</option></select></div>
                    <div><label className="text-sm font-medium text-gray-700">考试方式</label><select name="examode" defaultValue={editingCourse?.examode} className="mt-1 block w-full border border-gray-300 rounded-md p-2"><option value="考试">考试</option><option value="考查">考查</option></select></div>
                </div>
                <div><label className="text-sm font-medium text-gray-700">先修课</label><input name="prepare" defaultValue={editingCourse?.prepare} className="mt-1 block w-full border border-gray-300 rounded-md p-2"/></div>
                <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">保存</button>
            </form>
        </Modal>
    </div>
  );
};