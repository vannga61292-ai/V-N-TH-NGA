import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { GraduationCap, Users } from 'lucide-react';

export default function Landing() {
  const { login, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (role: 'teacher' | 'parent') => {
    try {
      await login(role);
      navigate(role === 'teacher' ? '/teacher' : '/parent');
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  if (profile) {
    return <Navigate to={profile.role === 'teacher' ? '/teacher' : '/parent'} replace />;
  }

  return (
    <div className="min-h-screen bg-brand-green-light flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-[40px] shadow-2xl max-w-md w-full text-center space-y-8 border-4 border-brand-green relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-2 bg-brand-yellow"></div>
        
        <div className="space-y-4">
          <motion.div 
            animate={{ rotate: [0, -5, 5, 0] }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="inline-block p-4 bg-brand-yellow-light rounded-full"
          >
            <img src="https://img.icons8.com/color/96/sun--v1.png" alt="Sun" className="w-16 h-16" />
          </motion.div>
          <h1 className="text-4xl font-bold text-brand-green-dark tracking-tight">LỚP 3 TUỔI A4</h1>
          <p className="text-lg text-slate-600 font-medium italic">"Kết nối yêu thương, đồng hành cùng con trẻ"</p>
        </div>

        <div className="grid gap-4">
          <button 
            onClick={() => handleLogin('teacher')}
            className="group relative bg-brand-green hover:bg-brand-green-dark text-white font-bold py-5 px-6 rounded-3xl transition-all transform hover:scale-105 shadow-xl flex items-center justify-center gap-3 overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform"></div>
            <GraduationCap className="w-6 h-6" />
            <span>Tôi là Giáo Viên 👩‍🏫</span>
          </button>
          
          <button 
            onClick={() => handleLogin('parent')}
            className="group relative bg-brand-yellow hover:bg-brand-yellow-dark text-brand-yellow-dark hover:text-white font-bold py-5 px-6 rounded-3xl transition-all transform hover:scale-105 shadow-xl flex items-center justify-center gap-3 overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform"></div>
            <Users className="w-6 h-6" />
            <span>Tôi là Phụ Huynh 👨‍👩‍👧</span>
          </button>
        </div>

        <p className="text-sm text-slate-400">
          Minh bạch • Kết nối • Tiện lợi
        </p>
      </motion.div>
      
      {/* Decorative Elements */}
      <div className="hidden md:block absolute bottom-10 left-10 opacity-20 pointer-events-none">
        <img src="https://img.icons8.com/color/144/child-skin-type-1.png" alt="Kid" />
      </div>
      <div className="hidden md:block absolute top-10 right-10 opacity-20 pointer-events-none">
        <img src="https://img.icons8.com/color/144/educational-toys.png" alt="Toys" />
      </div>
    </div>
  );
}

// Support Navigate import for the conditional check
import { Navigate } from 'react-router-dom';
