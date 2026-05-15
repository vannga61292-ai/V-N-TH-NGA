import { useState, useEffect, FormEvent } from 'react';
import { db } from '../../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Utensils, Coffee, Sun, Soup, Star, Save, Calendar, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { handleFirestoreError, OperationType, cn } from '../../lib/utils';
import { MenuItem } from '../../types';

export default function MenuManagement() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [menu, setMenu] = useState<Omit<MenuItem, 'id'>>({
    date: selectedDate,
    lunch: '',
    snack: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      try {
        const docRef = doc(db, 'menus', selectedDate);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setMenu(docSnap.data() as MenuItem);
        } else {
          setMenu({
            date: selectedDate,
            lunch: '',
            snack: '',
          });
        }
      } catch (error) {
        console.error('Error fetching menu:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [selectedDate]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    try {
      await setDoc(doc(db, 'menus', selectedDate), {
        ...menu,
        date: selectedDate
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `menus/${selectedDate}`);
    } finally {
      setLoading(false);
    }
  };

  const mealFields = [
    { key: 'lunch', label: 'Bữa trưa', icon: Sun, color: 'text-brand-green', bg: 'bg-brand-green/10' },
    { key: 'snack', label: 'Quà chiều', icon: Star, color: 'text-brand-pink', bg: 'bg-brand-pink/10' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Quản lý thực đơn</h1>
          <p className="text-slate-500 font-medium">Cập nhật thực đơn hàng ngày cho toàn trường.</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
           <Calendar className="text-brand-green ml-2" size={20} />
           <input 
             type="date" 
             value={selectedDate}
             onChange={(e) => setSelectedDate(e.target.value)}
             className="outline-none p-2 font-bold text-slate-700 cursor-pointer"
           />
        </div>
      </header>

      <motion.form 
        key={selectedDate}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSave}
        className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 space-y-8 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-2 bg-brand-green"></div>
        
        <div className="grid md:grid-cols-2 gap-8">
          {mealFields.map((field) => (
            <div key={field.key} className="space-y-3">
              <div className="flex items-center gap-2">
                <div className={cn("p-2 rounded-xl", field.bg)}>
                  <field.icon size={20} className={field.color} />
                </div>
                <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                  {field.label}
                </label>
              </div>
              <textarea 
                value={(menu as any)[field.key]}
                onChange={(e) => setMenu({ ...menu, [field.key]: e.target.value })}
                placeholder={`Nhập thực đơn ${field.label.toLowerCase()}...`}
                className="w-full h-32 p-4 rounded-3xl bg-slate-50 border-2 border-transparent focus:border-brand-green outline-none transition-all resize-none font-medium text-slate-700"
              />
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-4">
          <button 
            disabled={loading}
            type="submit"
            className="group relative bg-brand-green hover:bg-brand-green-dark text-white font-bold py-4 px-12 rounded-2xl transition-all shadow-xl flex items-center justify-center gap-2 disabled:opacity-50 min-w-[200px]"
          >
            {loading ? 'Đang lưu...' : success ? (
              <>
                <CheckCircle size={20} />
                Đã cập nhật
              </>
            ) : (
              <>
                <Save size={20} />
                Lưu thực đơn
              </>
            )}
          </button>
        </div>
      </motion.form>
    </div>
  );
}
