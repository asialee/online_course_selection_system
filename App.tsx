import React, { useState, useEffect } from 'react';
import { db } from './services/storage';
import { Role } from './types';
import { AdminDashboard } from './pages/AdminDashboard';
import { StudentDashboard } from './pages/StudentDashboard';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { GraduationCap, LogOut, User as UserIcon, Lock } from 'lucide-react';

const roleNames = {
  [Role.ADMIN]: '管理员',
  [Role.TEACHER]: '教师',
  [Role.STUDENT]: '学生',
};

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  // Load session from localStorage if exists (simple persistence)
  useEffect(() => {
    const storedUser = localStorage.getItem('ocss_user');
    const storedRole = localStorage.getItem('ocss_role');
    if (storedUser && storedRole) {
      setUser(JSON.parse(storedUser));
      setRole(storedRole as Role);
    }
    setLoading(false);
  }, []);

  const handleLogin = (u: any, r: Role) => {
    setUser(u);
    setRole(r);
    localStorage.setItem('ocss_user', JSON.stringify(u));
    localStorage.setItem('ocss_role', r);
  };

  const handleLogout = () => {
    setUser(null);
    setRole(null);
    localStorage.removeItem('ocss_user');
    localStorage.removeItem('ocss_role');
  };

  const handleUpdateUser = (updatedUser: any) => {
    setUser(updatedUser);
    localStorage.setItem('ocss_user', JSON.stringify(updatedUser));
  };

  if (loading) return null;

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-800 text-white flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-slate-700">
          <GraduationCap size={32} className="text-blue-400" />
          <div>
            <h1 className="text-xl font-bold tracking-wider">OCSS</h1>
            <p className="text-xs text-slate-400">在线选课系统</p>
          </div>
        </div>
        
        <div className="p-6 flex-1">
          <div className="flex items-center gap-3 mb-8 p-3 bg-slate-700 rounded-lg">
            <div className="bg-blue-500 rounded-full p-2">
              <UserIcon size={20} />
            </div>
            <div className="overflow-hidden">
              <p className="font-medium truncate">{user.name}</p>
              <p className="text-xs text-slate-400">{role ? roleNames[role] : ''}</p>
            </div>
          </div>

          <nav className="space-y-2">
             <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">菜单</div>
             {/* Navigation is handled inside dashboards for this simple app, 
                 but sidebar serves as context and logout area */}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-700">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors w-full p-2 rounded hover:bg-slate-700"
          >
            <LogOut size={20} /> 退出登录
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-6xl mx-auto">
          {role === Role.ADMIN && <AdminDashboard />}
          {role === Role.TEACHER && <TeacherDashboard user={user} />}
          {role === Role.STUDENT && <StudentDashboard user={user} onUpdateUser={handleUpdateUser} />}
        </div>
      </main>
    </div>
  );
};

const LoginPage: React.FC<{ onLogin: (u: any, r: Role) => void }> = ({ onLogin }) => {
  const [role, setRole] = useState<Role>(Role.STUDENT);
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = db.login(id, password, role);
    if (user) {
      onLogin(user, role);
    } else {
      setError('用户名或密码错误');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <div className="flex justify-center mb-6">
          <div className="bg-blue-100 p-3 rounded-full">
            <GraduationCap size={40} className="text-blue-600" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">欢迎回来</h2>
        <p className="text-center text-gray-500 mb-8">请登录您的账号</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-center space-x-4 mb-6 bg-gray-50 p-1 rounded-lg">
            {[Role.STUDENT, Role.TEACHER, Role.ADMIN].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                  role === r ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {roleNames[r]}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {role === Role.ADMIN ? '用户名' : role === Role.TEACHER ? '工号' : '学号'}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <UserIcon size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                required
                value={id}
                onChange={(e) => setId(e.target.value)}
                className="pl-10 block w-full border border-gray-300 rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500"
                placeholder={role === Role.ADMIN ? "admin" : "例如: 51251001"}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
             <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock size={18} className="text-gray-400" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 block w-full border border-gray-300 rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            登录
          </button>
        </form>
        
        <div className="mt-6 text-center text-xs text-gray-400">
           <p>默认密码: "password"</p>
           <p>管理员: admin | 学生: 51251001 | 教师: 001</p>
        </div>
      </div>
    </div>
  );
};

export default App;