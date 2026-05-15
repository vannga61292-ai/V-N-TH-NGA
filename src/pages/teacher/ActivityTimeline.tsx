import { useEffect, useState, FormEvent } from 'react';
import { collection, query, where, getDocs, addDoc, serverTimestamp, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { ActivityLog } from '../../types';
import { Camera, Send, Image as ImageIcon, Plus, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function ActivityTimeline() {
  const { profile } = useAuth();
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [isPosting, setIsPosting] = useState(false);
  const [newActivity, setNewActivity] = useState({ description: '', type: 'giờ học' as any });

  useEffect(() => {
    const q = query(
      collection(db, 'classes', profile?.classId || 'class_3TA4', 'activities'),
      orderBy('timestamp', 'desc')
    );
    
    return onSnapshot(q, (snap) => {
      setActivities(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ActivityLog)));
    });
  }, [profile]);

  const handlePost = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'classes', profile?.classId || 'class_3TA4', 'activities'), {
        ...newActivity,
        classId: profile?.classId || 'class_3TA4',
        timestamp: serverTimestamp(),
        mediaUrls: [], // For simplicity, we'll just use text updates for now
      });
      setIsPosting(false);
      setNewActivity({ description: '', type: 'giờ học' });
    } catch (error) {
      console.error('Error posting activity:', error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-4">
           <img src={profile?.photoURL} alt="Teacher" className="w-12 h-12 rounded-2xl border-2 border-brand-yellow" />
           <button 
             onClick={() => setIsPosting(true)}
             className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-400 text-left px-6 py-3 rounded-2xl font-medium transition-all"
           >
             Hôm nay các con học gì, chơi gì vậy cô {profile?.name}?
           </button>
        </div>
        <div className="flex justify-around border-t border-slate-50 pt-4">
          <button onClick={() => setIsPosting(true)} className="flex items-center gap-2 text-slate-600 font-bold text-sm hover:text-brand-green">
            <ImageIcon size={20} className="text-brand-green" /> Ảnh/Video
          </button>
          <button onClick={() => setIsPosting(true)} className="flex items-center gap-2 text-slate-600 font-bold text-sm hover:text-brand-yellow-dark">
            <Camera size={20} className="text-brand-yellow-dark" /> Trực tiếp
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <AnimatePresence>
          {activities.map((activity) => (
            <motion.div 
              key={activity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-green-light rounded-2xl flex items-center justify-center text-brand-green">
                      <Clock size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 uppercase text-xs tracking-wider">{activity.type}</p>
                      <p className="text-xs text-slate-400">
                        {activity.timestamp?.toDate ? format(activity.timestamp.toDate(), 'HH:mm - dd/MM/yyyy', { locale: vi }) : 'Vừa xong'}
                      </p>
                    </div>
                  </div>
                </div>
                
                <p className="text-slate-700 font-medium leading-relaxed">
                  {activity.description}
                </p>

                {activity.mediaUrls.length > 0 && (
                   <div className="grid grid-cols-2 gap-2 rounded-3xl overflow-hidden mt-4">
                     {activity.mediaUrls.map((url, i) => (
                       <img key={i} src={url} alt="Activity" className="w-full h-40 object-cover" />
                     ))}
                   </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isPosting && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.form 
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              onSubmit={handlePost}
              className="bg-white rounded-[40px] p-8 max-w-lg w-full space-y-6 shadow-2xl relative"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-800">Cập nhật hoạt động</h2>
                <button type="button" onClick={() => setIsPosting(false)} className="text-slate-400">Đóng</button>
              </div>

              <div className="flex gap-2 mb-4">
                {['giờ học', 'giờ chơi', 'giờ ăn', 'sức khỏe'].map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setNewActivity({...newActivity, type: t as any})}
                    className={cn(
                      "px-4 py-2 rounded-full text-xs font-bold transition-all border-2 capitalize",
                      newActivity.type === t ? "bg-brand-green border-brand-green text-white" : "border-slate-100 text-slate-500 hover:border-slate-200"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <textarea 
                required
                value={newActivity.description}
                onChange={e => setNewActivity({...newActivity, description: e.target.value})}
                placeholder="Mô tả hoạt động của các con hôm nay..."
                className="w-full h-40 p-4 rounded-3xl bg-slate-50 border-2 border-transparent focus:border-brand-green outline-none transition-all resize-none font-medium"
              />

              <div className="flex gap-4">
                <button 
                  type="button"
                  className="flex items-center justify-center gap-2 p-4 rounded-2xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 transition-all flex-1"
                >
                  <ImageIcon size={20} />
                  Thêm ảnh
                </button>
                <button 
                  type="submit"
                  className="bg-brand-green hover:bg-brand-green-dark text-white font-bold py-4 px-10 rounded-2xl transition-all shadow-xl flex-1 flex items-center justify-center gap-2"
                >
                  <Send size={20} />
                  Đăng tin
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { cn } from '../../lib/utils';
import { serverTimestamp as fsServerTimestamp } from 'firebase/firestore';
