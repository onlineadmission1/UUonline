import { Navigate, Route, Routes } from 'react-router-dom';
import { FirebaseProvider } from '../contexts/FirebaseContext';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { AdminLoginPage } from '../pages/AdminLoginPage';

export function AdminRoutes() {
  return (
    <FirebaseProvider>
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />
        <Route path="login/" element={<AdminLoginPage />} />
        <Route index element={<AdminDashboardPage />} />
        <Route path="*" element={<Navigate to="/admin/" replace />} />
      </Routes>
    </FirebaseProvider>
  );
}
