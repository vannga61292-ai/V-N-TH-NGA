import { useState, FormEvent } from 'react';
import { useAuth } from '../../AuthContext';
import { db } from '../../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { User, Save, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function ProfileSettings() {
  const { profile } = useAuth();
  const [name, setName] = useState(profile?.name || '');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    setLoading(true);
    setSuccess(false);
    try {
      const docRef = doc(db, 'users', profile.uid);
      await updateDoc(docRef, { name });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-800">Cài đặt tài khoản</h1>
        <p className="text-slate-500 font-medium">Cập nhật thông tin cá nhân của bạn.</p>
      </header>

      <motion.form 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleUpdate}
        className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 space-y-6"
      >
        <div className="flex flex-col items-center gap-4 mb-4">
          <div className="relative">
            <img src={profile?.photoURL} alt="Avatar" className="w-24 h-24 rounded-full border-4 border-brand-yellow shadow-lg" />
            <div className="absolute -bottom-1 -right-1 bg-brand-green text-white p-1.5 rounded-full border-2 border-white">
              <User size={16} />
            </div>
          </div>
          <p className="text-xs font-bold text-slate-400 bg-slate-100 px-4 py-1 rounded-full uppercase">
            {profile?.role === 'teacher' ? 'Tài khoản Giáo viên' : 'Tài khoản Phụ huynh'}
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-500 ml-1">Họ và tên hiển thị</label>
          <input 
            required
            type="text" 
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full p-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-brand-green outline-none transition-all font-bold text-slate-700"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-500 ml-1">Email (Không thể đổi)</label>
          <input 
            disabled
            type="email" 
            value={profile?.email}
            className="w-full p-4 rounded-2xl bg-slate-100 text-slate-400 border-none outline-none cursor-not-allowed"
          />
        </div>

        <button 
          disabled={loading}
          type="submit"
          className="w-full bg-brand-green hover:bg-brand-green-dark text-white font-bold py-4 rounded-2xl transition-all shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? 'Đang lưu...' : success ? (
            <>
              <CheckCircle size={20} />
              Đã cập nhật
            </>
          ) : (
            <>
              <Save size={20} />
              Lưu thay đổi
            </>
          )}
        </button>
      </motion.form>
    </div>
  );
}
