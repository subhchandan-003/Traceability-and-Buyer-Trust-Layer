import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import LoadingScreen from './components/common/LoadingScreen';

// Layouts
import AdminLayout from './components/layout/AdminLayout';
import BuyerLayout from './components/layout/BuyerLayout';

// Public
import PublicLandingPage from './components/public/PublicLandingPage';

// Auth
import LoginPage from './components/auth/LoginPage';

// Admin
import AdminBatchList from './components/admin/AdminBatchList';
import AdminBatchDetail from './components/admin/AdminBatchDetail';
import AdminAccessGrants from './components/admin/AdminAccessGrants';
import AdminAuditLogs from './components/admin/AdminAuditLogs';
import AdminAnalytics from './components/admin/AdminAnalytics';

// Buyer
import BuyerBatchList from './components/buyer/BuyerBatchList';
import BatchDealRoom from './components/buyer/BatchDealRoom';

// Route guards
function RequireAuth({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function RedirectIfAuth({ children }) {
  const { user, loading, isAdmin, isBuyer } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user) {
    if (isAdmin) return <Navigate to="/admin" replace />;
    if (isBuyer) return <Navigate to="/buyer" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* ── Public batch page ── */}
      <Route path="/p/:publicToken" element={<PublicLandingPage />} />

      {/* ── Auth ── */}
      <Route
        path="/login"
        element={
          <RedirectIfAuth>
            <LoginPage />
          </RedirectIfAuth>
        }
      />

      {/* ── Admin Console ── */}
      <Route
        path="/admin"
        element={
          <RequireAuth allowedRoles={['ADMIN', 'QA', 'PUBLISHER']}>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<AdminBatchList />} />
        <Route path="batches/:batchId" element={<AdminBatchDetail />} />
        <Route path="access-grants" element={<AdminAccessGrants />} />
        <Route path="audit-logs" element={<AdminAuditLogs />} />
        <Route path="analytics" element={<AdminAnalytics />} />
      </Route>

      {/* ── Buyer Portal ── */}
      <Route
        path="/buyer"
        element={
          <RequireAuth allowedRoles={['ADMIN', 'BUYER_ADMIN', 'BUYER_QA', 'BUYER_PROCUREMENT', 'AUDITOR']}>
            <BuyerLayout />
          </RequireAuth>
        }
      >
        <Route index element={<BuyerBatchList />} />
        <Route path="batches/:batchId" element={<BatchDealRoom />} />
      </Route>

      {/* ── Default redirect ── */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
