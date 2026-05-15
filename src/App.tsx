import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ReactNode } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import Landing from './pages/Landing';
import TeacherDashboard from './pages/TeacherDashboard';
import ParentDashboard from './pages/ParentDashboard';

function PrivateRoute({ children, role }: { children: ReactNode, role: 'teacher' | 'parent' }) {
  const { profile, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center">Đang tải...</div>;
  if (!profile || profile.role !== role) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route 
          path="/" 
          element={
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Landing />
            </motion.div>
          } 
        />
        <Route 
          path="/teacher/*" 
          element={
            <PrivateRoute role="teacher">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <TeacherDashboard />
              </motion.div>
            </PrivateRoute>
          } 
        />
        <Route 
          path="/parent/*" 
          element={
            <PrivateRoute role="parent">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <ParentDashboard />
              </motion.div>
            </PrivateRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AnimatedRoutes />
      </Router>
    </AuthProvider>
  );
}
