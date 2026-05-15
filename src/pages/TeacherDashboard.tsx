import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Settings, Home, Users, Utensils, Heart, Image as ImageIcon } from 'lucide-react';
import TeacherHome from './teacher/TeacherHome';
import StudentManagement from './teacher/StudentManagement';
import ActivityTimeline from './teacher/ActivityTimeline';
import MenuManagement from './teacher/MenuManagement';
import ProfileSettings from './shared/ProfileSettings';

const navItems = [
  { icon: Home, label: 'Tổng quan', path: '/teacher' },
  { icon: Users, label: 'Học sinh', path: '/teacher/students' },
  { icon: ImageIcon, label: 'Hoạt động', path: '/teacher/activities' },
  { icon: Utensils, label: 'Thực đơn', path: '/teacher/menu' },
  { icon: Settings, label: 'Cài đặt', path: '/teacher/settings' },
];

export default function TeacherDashboard() {
  return (
    <DashboardLayout items={navItems}>
      <Routes>
        <Route index element={<TeacherHome />} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="activities" element={<ActivityTimeline />} />
        <Route path="menu" element={<MenuManagement />} />
        <Route path="settings" element={<ProfileSettings />} />
        <Route path="*" element={<Navigate to="/teacher" replace />} />
      </Routes>
    </DashboardLayout>
  );
}
