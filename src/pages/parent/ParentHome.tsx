import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { ActivityLog, Student } from '../../types';
import { Camera, Clock, Heart, Utensils } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function ParentHome() {
  const { profile } = useAuth();
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [child, setChild] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChildAndActivities = async () => {
      try {
        // Find child
        const qChild = query(collection(db, 'students'), where('parentId', '==', profile?.uid || ''));
        const childSnap = await getDocs(qChild);
        
        let classId = profile?.classId || 'class_3TA4';
        if (!childSnap.empty) {
          const childData = { id: childSnap.docs[0].id, ...childSnap.docs[0].data() } as Student;
          setChild(childData);
          classId = childData.classId;
        }

        // Subscribe to activities
        const qAct = query(
          collection(db, 'classes', classId, 'activities'),
          orderBy('timestamp', 'desc')
        );
        
        const unsub = onSnapshot(qAct, (snap) => {
          setActivities(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ActivityLog)));
          setLoading(false);
        });
        
        return unsub;
      } catch (error) {
        console.error('Error fetching parent data:', error);
        setLoading(false);
      }
    };
    
    fetchChildAndActivities();
  }, [profile]);

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate-800">Bé {child?.name || 'nhà mình'} 👋</h1>
          <p className="text-slate-500 font-medium italic">Hôm nay bé ở trường rất ngoan ạ!</p>
        </div>
        <div className="w-16 h-16 bg-brand-yellow-light rounded-[24px] flex items-center justify-center p-2 border-2 border-brand-yellow relative">
           <img src="https://img.icons8.com/color/96/child-skin-type-1.png" alt="Baby" className="w-full h-full object-contain" />
           <div className="absolute -bottom-1 -right-1 bg-brand-green w-5 h-5 rounded-full border-2 border-white"></div>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex flex-col items-center gap-2 text-center">
          <div className="bg-brand-green/10 text-brand-green p-3 rounded-2xl mb-2">
            <Utensils size={24} />
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Bữa trưa</p>
          <p className="font-bold text-slate-800">Ăn hết suất</p>
        </div>
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex flex-col items-center gap-2 text-center">
          <div className="bg-brand-yellow/10 text-brand-yellow-dark p-3 rounded-2xl mb-2">
            <Heart size={24} />
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sức khỏe</p>
          <p className="font-bold text-slate-800">Bình thường</p>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Camera className="text-brand-green" /> 
          Góc ảnh lớp học
        </h2>

        {loading ? (
          <div className="text-center py-12 text-slate-400">Đang tải hoạt động...</div>
        ) : activities.length > 0 ? (
          <div className="space-y-6 relative before:absolute before:left-[19px] before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-100">
            {activities.map((act) => (
              <motion.div 
                key={act.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="relative pl-12"
              >
                <div className="absolute left-0 top-0 w-10 h-10 bg-white border-4 border-slate-50 rounded-full flex items-center justify-center z-10 text-brand-green shadow-sm">
                   <div className="w-3 h-3 bg-brand-green rounded-full"></div>
                </div>
                
                <div className="bg-white p-5 rounded-[32px] shadow-sm border border-slate-100 space-y-3 transition-all hover:border-brand-green/30">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-white bg-brand-green px-3 py-1 rounded-full uppercase tracking-widest">
                      {act.type}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                      <Clock size={12} />
                      {act.timestamp?.toDate ? format(act.timestamp.toDate(), 'HH:mm', { locale: vi }) : 'Vừa xong'}
                    </span>
                  </div>
                  
                  <p className="text-slate-700 leading-relaxed font-medium">
                    {act.description}
                  </p>

                  {act.mediaUrls.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 rounded-2xl overflow-hidden mt-3">
                      {act.mediaUrls.map((url, i) => (
                        <img key={i} src={url} alt="Activity" className="w-full h-32 object-cover" />
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white p-12 rounded-[40px] text-center border-2 border-dashed border-slate-200">
            <p className="text-slate-400 font-medium italic">Hiện chưa có cập nhật mới từ cô giáo ạ.</p>
          </div>
        )}
      </div>
    </div>
  );
}
