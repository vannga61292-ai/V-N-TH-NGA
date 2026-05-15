import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Settings, Home, Utensils, MessageSquare, Heart, Image as ImageIcon } from 'lucide-react';
import ParentHome from './parent/ParentHome';
import ChildNutrition from './parent/ChildNutrition';
import MenuOverview from './parent/MenuOverview';
import ProfileSettings from './shared/ProfileSettings';

const navItems = [
  { icon: Home, label: 'Bé hôm nay', path: '/parent' },
  { icon: Heart, label: 'Sức khỏe', path: '/parent/nutrition' },
  { icon: Utensils, label: 'Thực đơn', path: '/parent/menu' },
  { icon: Settings, label: 'Cài đặt', path: '/parent/settings' },
];

export default function ParentDashboard() {
  return (
    <DashboardLayout items={navItems}>
      <Routes>
        <Route index element={<ParentHome />} />
        <Route path="nutrition" element={<ChildNutrition />} />
        <Route path="menu" element={<MenuOverview />} />
        <Route path="settings" element={<ProfileSettings />} />
        <Route path="messages" element={<div className="p-8"><h1>Tin nhắn (Sắp ra mắt)</h1></div>} />
        <Route path="*" element={<Navigate to="/parent" replace />} />
      </Routes>
    </DashboardLayout>
  );
}
