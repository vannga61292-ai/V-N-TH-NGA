import { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { MenuItem } from '../../types';
import { Coffee, Sun, Soup, Star, Calendar } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';

export default function MenuOverview() {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'menus'), orderBy('date', 'desc'), limit(7));
    const unsubscribe = onSnapshot(q, (snap) => {
      setMenus(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem)));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Thực đơn hàng tuần</h1>
          <p className="text-slate-500 font-medium">Đảm bảo dinh dưỡng và sự ngon miệng cho bé.</p>
        </div>
        <div className="bg-brand-pink/10 text-brand-pink p-4 rounded-[28px]">
          <Star size={32} />
        </div>
      </header>

      {loading ? (
        <div className="text-center py-20 text-slate-400">Đang tải thực đơn...</div>
      ) : menus.length > 0 ? (
        <div className="space-y-6">
          {menus.map((menu, i) => (
            <motion.div 
              key={menu.id || menu.date}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={cn(
                "p-8 rounded-[48px] shadow-sm border space-y-6 relative overflow-hidden",
                menu.date === todayStr ? "bg-white border-brand-green/30 ring-4 ring-brand-green/5" : "bg-white/60 border-slate-100"
              )}
            >
              {menu.date === todayStr && (
                <div className="absolute top-6 right-8 bg-brand-green text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest text-center">
                  Hôm nay
                </div>
              )}
              
              <div className="flex items-center gap-4">
                <div className="bg-slate-100 w-16 h-16 rounded-[24px] flex flex-col items-center justify-center">
                   <Calendar size={18} className="text-slate-400 mb-0.5" />
                   <span className="text-lg font-black text-slate-800 leading-none">{menu.date.split('-')[2]}/{menu.date.split('-')[1]}</span>
                </div>
                <h2 className="text-xl font-extrabold text-slate-800 uppercase tracking-tight">Ngày {menu.date.split('-').reverse().join('/')}</h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                {[
                  { label: 'Bữa trưa', value: menu.lunch, icon: Sun, color: 'text-brand-green', bg: 'bg-brand-green/10' },
                  { label: 'Quà chiều', value: menu.snack, icon: Star, color: 'text-brand-pink', bg: 'bg-brand-pink/10' },
                ].map((m) => (
                  <div key={m.label} className="space-y-3">
                     <div className="flex items-center gap-2">
                       <div className={cn("p-2 rounded-xl", m.bg)}>
                         <m.icon size={16} className={m.color} />
                       </div>
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{m.label}</span>
                     </div>
                     <p className="text-sm font-bold text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50/50 p-3 rounded-2xl border border-slate-100/50">
                       {m.value || 'Chưa cập nhật'}
                     </p>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-20 rounded-[40px] text-center border-2 border-dashed border-slate-200">
          <p className="text-slate-400 font-medium italic">Hiện chưa có thực đơn nào được cập nhật cho tuần này.</p>
        </div>
      )}
    </div>
  );
}
