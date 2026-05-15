import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { Student, ActivityLog } from '../../types';
import { Users, Camera, Utensils, Calendar } from 'lucide-react';
import { motion } from 'motion/react';
import { cn, handleFirestoreError, OperationType } from '../../lib/utils';

export default function TeacherHome() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ students: 0, activities: 0 });
  const [recentActivities, setRecentActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([
    { id: 1, time: '07:15-08:20', task: 'Đón trẻ & Tập thể dục sáng', done: true },
    { id: 2, time: '08:20-09:00', task: 'Hoạt động học có chủ đích', done: true },
    { id: 3, time: '09:00-09:40', task: 'Hoạt động vui chơi ngoài trời', done: false },
    { id: 4, time: '09:40-10:20', task: 'Hoạt động góc', done: false },
    { id: 5, time: '10:20-11:00', task: 'Vệ sinh và ăn trưa', done: false },
  ]);

  const toggleTask = (id: number) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch student count
        const qStudents = query(collection(db, 'students'), where('classId', '==', profile?.classId || 'class_3TA4'));
        const studentSnap = await getDocs(qStudents);
        
        // Fetch recent activities
        const qActivities = query(
          collection(db, 'classes', profile?.classId || 'class_3TA4', 'activities'),
          orderBy('timestamp', 'desc'),
          limit(3)
        );
        const activitySnap = await getDocs(qActivities);
        
        setStats({
          students: studentSnap.size,
          activities: activitySnap.size
        });
        
        setRecentActivities(activitySnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ActivityLog)));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'dashboard_data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [profile]);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-800">Chào cô, {profile?.name}! 👋</h1>
        <p className="text-slate-500 font-medium">Hôm nay lớp {profile?.classId || 'Lớp 3TA4'} thế nào rồi ạ?</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Users, label: 'Học sinh', value: stats.students, color: 'bg-blue-500' },
          { icon: Camera, label: 'Hoạt động', value: stats.activities, color: 'bg-purple-500' },
          { icon: Utensils, label: 'Bữa ăn', value: '12/15', color: 'bg-orange-500' },
          { icon: Calendar, label: 'Ngày học', value: 'Thứ Sáu', color: 'bg-green-500' },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4"
          >
            <div className={stat.color + " p-3 rounded-2xl text-white shadow-lg"}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">Hoạt động gần đây</h2>
            <button className="text-brand-green font-bold text-sm hover:underline">Xem tất cả</button>
          </div>
          
          <div className="space-y-4">
            {recentActivities.length > 0 ? (
              recentActivities.map((act) => (
                <div key={act.id} className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex gap-4">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex-shrink-0 flex items-center justify-center">
                    <Camera className="text-slate-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-slate-800">{act.type.toUpperCase()}</p>
                    <p className="text-sm text-slate-600 line-clamp-1">{act.description}</p>
                    <p className="text-xs text-slate-400 mt-1">2 giờ trước</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-slate-100 p-8 rounded-3xl text-center text-slate-400 italic">
                Chưa có hoạt động nào được ghi lại trong hôm nay.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-800">Lịch trình hôm nay</h2>
          <div className="space-y-3">
             {tasks.map((task) => (
               <button 
                 key={task.id} 
                 onClick={() => toggleTask(task.id)}
                 className="w-full flex gap-4 items-start relative pb-4 text-left group"
               >
                 <div className="text-[10px] font-bold text-slate-400 w-20 mt-1">{task.time}</div>
                 <div className={cn(
                   "flex-1 p-3 rounded-2xl text-sm font-medium transition-all",
                   task.done ? "bg-brand-green/10 text-brand-green border border-brand-green/20" : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
                 )}>
                   {task.task}
                 </div>
               </button>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
}
