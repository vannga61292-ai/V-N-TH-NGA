import { useEffect, useState, FormEvent } from 'react';
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { Student } from '../../types';
import { UserPlus, Search, MoreVertical, Baby, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, handleFirestoreError, OperationType } from '../../lib/utils';
import { doc, deleteDoc } from 'firebase/firestore';

export default function StudentManagement() {
  const { profile } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isBulkAdding, setIsBulkAdding] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', dob: '', gender: 'Nam' as const });

  const bulkList = [
    "Lỗ Ngọc Bảo Nhi", "Hoàng Tuấn Phong", "Nguyễn Văn Nam Sơn", "Nguyễn Khải Trí", 
    "Error Hà Phương", "Nguyễn Minh Khang", "Hoàng Tuệ Như", "Phan Khôi Nguyên", 
    "Đỗ Bảo An", "Đoàn Minh Hiếu", "Đỗ Tuệ An", "Ngô Minh Anh", "Nguyễn Trần Châu Anh", 
    "Hoàng Ánh Dương", "Ngô Đức Minh", "Bùi Minh Chính", "Đặng Tiến Anh", 
    "Đỗ Khánh Linh", "Lê Thanh Diệu Nhi", "Nguyễn Minh Khôi", "Hoàng Quang Khải"
  ];

  const handleBulkAdd = async () => {
    setLoading(true);
    try {
      const promises = bulkList.map(name => {
        const studentData = {
          name,
          dob: '2022-01-01', // Default DOB for seed
          gender: 'Nam',
          classId: profile?.classId || 'class_3TA4',
        };
        return addDoc(collection(db, 'students'), studentData);
      });
      await Promise.all(promises);
      const q = query(collection(db, 'students'), where('classId', '==', profile?.classId || 'class_3TA4'));
      const snap = await getDocs(q);
      setStudents(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student)));
      setIsBulkAdding(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const q = query(collection(db, 'students'), where('classId', '==', profile?.classId || 'class_3TA4'));
        const snap = await getDocs(q);
        setStudents(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student)));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'students');
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [profile]);

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa học sinh này?')) return;
    try {
      await deleteDoc(doc(db, 'students', id));
      setStudents(students.filter(s => s.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `students/${id}`);
    }
  };

  const handleAddStudent = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const studentData: Omit<Student, 'id'> = {
        ...newStudent,
        classId: profile?.classId || 'class_3TA4',
      };
      const docRef = await addDoc(collection(db, 'students'), studentData);
      setStudents([...students, { id: docRef.id, ...studentData }]);
      setIsAdding(false);
      setNewStudent({ name: '', dob: '', gender: 'Nam' });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'students');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Danh sách lớp {profile?.classId || 'Lớp 3TA4'}</h1>
          <p className="text-slate-500">Quản lý và theo dõi thông tin học sinh của bạn.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsBulkAdding(true)}
            className="bg-brand-yellow hover:bg-brand-yellow-dark text-brand-yellow-dark hover:text-white font-bold py-3 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg"
          >
            Nhập nhanh {bulkList.length} bé
          </button>
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-brand-green hover:bg-brand-green-dark text-white font-bold py-3 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg"
          >
            <UserPlus size={20} />
            Thêm học sinh
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[32px] p-2 shadow-sm border border-slate-100">
        <div className="p-4 border-b border-slate-50 flex items-center gap-3">
          <Search className="text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Tìm kiếm học sinh..." 
            className="flex-1 outline-none text-slate-600 bg-transparent"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-slate-400 text-sm font-medium">
                <th className="p-4 font-semibold">Tên học sinh</th>
                <th className="p-4 font-semibold">Ngày sinh</th>
                <th className="p-4 font-semibold">Giới tính</th>
                <th className="p-4 font-semibold">Phụ huynh</th>
                <th className="p-4 font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-brand-green-light rounded-full flex items-center justify-center text-brand-green font-bold text-lg">
                        {student.name.charAt(0)}
                      </div>
                      <span className="font-bold text-slate-700">{student.name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-slate-600 font-medium">{student.dob || 'Chưa cập nhật'}</td>
                  <td className="p-4">
                     <span className={cn(
                       "px-3 py-1 rounded-full text-xs font-bold",
                       student.gender === 'Nam' ? "bg-blue-100 text-blue-600" : "bg-pink-100 text-pink-600"
                     )}>
                       {student.gender}
                     </span>
                  </td>
                  <td className="p-4 text-slate-500 text-sm italic">
                    {student.parentId ? 'Đã kết nối' : 'Chưa kết nối'}
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => handleDelete(student.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-2"
                    >
                      <Trash2 size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.form 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onSubmit={handleAddStudent}
              className="bg-white rounded-[40px] p-8 max-w-md w-full space-y-6 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-brand-green"></div>
              <h2 className="text-2xl font-bold text-slate-800">Thông tin bé mới</h2>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 ml-1">Họ và tên</label>
                  <input 
                    required
                    type="text" 
                    value={newStudent.name}
                    onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                    placeholder="Nguyễn Văn A"
                    className="w-full p-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-brand-green outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 ml-1">Ngày sinh</label>
                  <input 
                    required
                    type="date" 
                    value={newStudent.dob}
                    onChange={e => setNewStudent({...newStudent, dob: e.target.value})}
                    className="w-full p-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-brand-green outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 ml-1">Giới tính</label>
                  <div className="grid grid-cols-2 gap-4">
                    {['Nam', 'Nữ'].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setNewStudent({...newStudent, gender: g as any})}
                        className={cn(
                          "py-3 rounded-2xl font-bold transition-all border-2",
                          newStudent.gender === g ? "border-brand-green bg-brand-green/10 text-brand-green" : "border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200"
                        )}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="flex-1 py-4 font-bold text-slate-400 hover:bg-slate-50 rounded-2xl transition-all"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 font-bold bg-brand-green text-white rounded-2xl hover:bg-brand-green-dark transition-all shadow-lg"
                >
                  Lưu bé
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isBulkAdding && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-[40px] p-8 max-w-md w-full space-y-6 shadow-2xl relative"
            >
              <h2 className="text-2xl font-bold text-slate-800">Nhập danh sách học sinh</h2>
              <p className="text-slate-500 text-sm">Hệ thống sẽ tự động thêm {bulkList.length} học sinh bạn vừa gửi vào lớp <b>{profile?.classId || 'Lớp 3TA4'}</b>.</p>
              
              <div className="max-h-60 overflow-y-auto bg-slate-50 rounded-2xl p-4 text-sm text-slate-600 space-y-1">
                {bulkList.map((name, idx) => (
                  <div key={idx}>{idx + 1}. {name}</div>
                ))}
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setIsBulkAdding(false)}
                  className="flex-1 py-4 font-bold text-slate-400 hover:bg-slate-50 rounded-2xl transition-all"
                >
                  Hủy
                </button>
                <button 
                  onClick={handleBulkAdd}
                  className="flex-1 py-4 font-bold bg-brand-green text-white rounded-2xl hover:bg-brand-green-dark transition-all shadow-xl"
                >
                  Xác nhận nhập
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
