import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { HealthRecord, MealRecord } from '../../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Ruler, Weight, Utensils } from 'lucide-react';

export default function ChildNutrition() {
  const { profile } = useAuth();
  const [healthHistory, setHealthHistory] = useState<HealthRecord[]>([]);
  const [meals, setMeals] = useState<MealRecord[]>([]);

  useEffect(() => {
    // Mocking some data for visualization if none exists
    const mockHealth: HealthRecord[] = [
      { id: '1', studentId: 's1', date: '2026-01-01', height: 95, weight: 14 },
      { id: '2', studentId: 's1', date: '2026-02-01', height: 96, weight: 14.5 },
      { id: '3', studentId: 's1', date: '2026-03-01', height: 97.5, weight: 15 },
      { id: '4', studentId: 's1', date: '2026-04-01', height: 98, weight: 15.2 },
      { id: '5', studentId: 's1', date: '2026-05-01', height: 99, weight: 15.5 },
    ];
    setHealthHistory(mockHealth);
    
    setMeals([
      { id: 'm1', studentId: 's1', date: '15/05', status: 'Ăn hết', note: 'Ngon miệng' },
      { id: 'm2', studentId: 's1', date: '14/05', status: 'Ăn hết', note: '' },
      { id: 'm3', studentId: 's1', date: '13/05', status: 'Ăn một nửa', note: 'Hơi mệt' },
    ]);
  }, []);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Sức khỏe & Dinh dưỡng</h1>
        <p className="text-slate-500 font-medium">Theo dõi sự phát triển của bé yêu mỗi ngày.</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 space-y-6">
          <div className="flex items-center justify-between">
             <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
               <Ruler className="text-brand-green" /> Biểu đồ chiều cao (cm)
             </h2>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={healthHistory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" hide />
                <YAxis domain={['auto', 'auto']} hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="height" 
                  stroke="#22c55e" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#22c55e', strokeWidth: 2, stroke: '#fff' }} 
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 space-y-6">
          <div className="flex items-center justify-between">
             <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
               <Weight className="text-brand-orange" /> Biểu đồ cân nặng (kg)
             </h2>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={healthHistory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" hide />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="weight" 
                  stroke="#fb923c" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#fb923c', strokeWidth: 2, stroke: '#fff' }} 
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Utensils className="text-brand-yellow-dark" /> Nhật ký ăn uống
        </h2>
        <div className="space-y-4">
          {meals.map((meal) => (
            <div key={meal.id} className="flex items-center justify-between p-4 rounded-3xl bg-slate-50 border border-slate-100">
               <div className="flex items-center gap-4">
                 <div className="bg-white w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-slate-400 text-sm shadow-sm">
                   {meal.date}
                 </div>
                 <div>
                   <p className="font-bold text-slate-800">{meal.status}</p>
                   <p className="text-xs text-slate-500">{meal.note || 'Không có ghi chú'}</p>
                 </div>
               </div>
               <div className={cn(
                 "w-3 h-3 rounded-full",
                 meal.status === 'Ăn hết' ? "bg-brand-green" : "bg-brand-yellow"
               )}></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { cn } from '../../lib/utils';
