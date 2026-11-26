import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppLayout from './layouts/AppLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import PlotsPage from './pages/PlotsPage';
import CropAdvisorPage from './pages/CropAdvisorPage';
import OptimizerPage from './pages/OptimizerPage';
import SoilAdvisorPage from './pages/SoilAdvisorPage';
import DiseaseCheckPage from './pages/DiseaseCheckPage';
import MarketplacePage from './pages/MarketplacePage';
import EquipmentRentalPage from './pages/EquipmentRentalPage';
import AdminPage from './pages/AdminPage';

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f3ea] text-[#14452f] font-semibold">
        Loading AgriSaathi...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route
          path="/plots"
          element={
            <ProtectedRoute allowedRoles={['farmer', 'admin']}>
              <PlotsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/crop-advisor"
          element={
            <ProtectedRoute allowedRoles={['farmer', 'admin']}>
              <CropAdvisorPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/optimizer"
          element={
            <ProtectedRoute allowedRoles={['farmer', 'admin']}>
              <OptimizerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/soil-advisor"
          element={
            <ProtectedRoute allowedRoles={['farmer', 'admin']}>
              <SoilAdvisorPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/disease-check"
          element={
            <ProtectedRoute allowedRoles={['farmer', 'admin']}>
              <DiseaseCheckPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/marketplace"
          element={
            <ProtectedRoute allowedRoles={['farmer', 'buyer', 'admin']}>
              <MarketplacePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/equipment"
          element={
            <ProtectedRoute allowedRoles={['farmer', 'equipment_owner', 'admin']}>
              <EquipmentRentalPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
