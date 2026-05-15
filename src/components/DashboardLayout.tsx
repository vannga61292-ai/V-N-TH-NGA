import { useNavigate, NavLink } from 'react-router-dom';
import { ReactNode } from 'react';
import { useAuth } from '../AuthContext';
import { LogOut, Home, Users, Utensils, MessageSquare, Heart } from 'lucide-react';
import { cn } from '../lib/utils';

interface NavItem {
  icon: any;
  label: string;
  path: string;
}

export default function DashboardLayout({ children, items }: { children: ReactNode, items: NavItem[] }) {
  const { logout, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 p-6 space-y-8 sticky top-0 h-screen">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-green rounded-xl flex items-center justify-center text-white font-bold text-xl">L</div>
          <div>
            <h2 className="font-bold text-slate-800 leading-none">LỚP 3 TUỔI A4</h2>
            <p className="text-xs text-slate-500 mt-1">{profile?.role === 'teacher' ? 'Giáo Viên' : 'Phụ Huynh'}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors",
                isActive ? "bg-brand-green text-white shadow-md" : "text-slate-600 hover:bg-slate-100"
              )}
            >
              <item.icon size={20} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3 px-4 mb-6">
            <img src={profile?.photoURL} alt="Avatar" className="w-10 h-10 rounded-full border-2 border-brand-yellow" />
            <div className="flex-1 truncate">
              <p className="font-bold text-sm text-slate-800 truncate">{profile?.name}</p>
              <p className="text-xs text-slate-500 truncate">{profile?.email}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-left text-red-500 hover:bg-red-50 rounded-xl font-medium transition-colors"
          >
            <LogOut size={20} />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 p-4 sticky top-0 z-50 flex items-center justify-between">
           <h2 className="font-bold text-slate-800">LỚP 3 TUỔI A4</h2>
           <img src={profile?.photoURL} alt="Avatar" className="w-8 h-8 rounded-full border-2 border-brand-yellow" />
        </header>
        
        <div className="p-4 md:p-8 max-w-6xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-2 py-2 flex justify-around items-center z-50">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex flex-col items-center gap-1 p-2 rounded-lg transition-colors",
              isActive ? "text-brand-green" : "text-slate-400"
            )}
          >
            <item.icon size={24} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
