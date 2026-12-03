import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { Spinner } from '@/components/common/Spinner';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { InitialAuthPage } from '@/pages/auth/InitialAuthPage';
import { GuestRoute } from '@/routes/GuestRoute';
import { ProtectedRoute } from '@/routes/ProtectedRoute';

const LoginPage = lazy(() =>
  import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const DashboardPage = lazy(() =>
  import('@/pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const UsersListPage = lazy(() =>
  import('@/pages/admin/users/UsersListPage').then((m) => ({
    default: m.UsersListPage,
  })),
);
const ProductsListPage = lazy(() =>
  import('@/pages/admin/products/ProductsListPage').then((m) => ({
    default: m.ProductsListPage,
  })),
);
const ProductFormPage = lazy(() =>
  import('@/pages/admin/products/ProductFormPage').then((m) => ({
    default: m.ProductFormPage,
  })),
);
const ProductDetailPage = lazy(() =>
  import('@/pages/admin/products/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  })),
);
const ProductImportPage = lazy(() =>
  import('@/pages/admin/products/ProductImportPage').then((m) => ({
    default: m.ProductImportPage,
  })),
);
const SalesListPage = lazy(() =>
  import('@/pages/admin/sales/SalesListPage').then((m) => ({
    default: m.SalesListPage,
  })),
);
const SalesFormPage = lazy(() =>
  import('@/pages/admin/sales/SalesFormPage').then((m) => ({
    default: m.SalesFormPage,
  })),
);
const SalesDetailPage = lazy(() =>
  import('@/pages/admin/sales/SalesDetailPage').then((m) => ({
    default: m.SalesDetailPage,
  })),
);
const SalesImportPage = lazy(() =>
  import('@/pages/admin/sales/SalesImportPage').then((m) => ({
    default: m.SalesImportPage,
  })),
);
const TargetsListPage = lazy(() =>
  import('@/pages/admin/targets/TargetsListPage').then((m) => ({
    default: m.TargetsListPage,
  })),
);
const ActivityLogsListPage = lazy(() =>
  import('@/pages/admin/activityLogs/ActivityLogsListPage').then((m) => ({
    default: m.ActivityLogsListPage,
  })),
);
const ReportsPage = lazy(() =>
  import('@/pages/admin/reports/ReportsPage').then((m) => ({
    default: m.ReportsPage,
  })),
);
const RolesListPage = lazy(() =>
  import('@/pages/admin/roles/RolesListPage').then((m) => ({
    default: m.RolesListPage,
  })),
);
const RoleDetailPage = lazy(() =>
  import('@/pages/admin/roles/RoleDetailPage').then((m) => ({
    default: m.RoleDetailPage,
  })),
);
const RoleFormPage = lazy(() =>
  import('@/pages/admin/roles/RoleFormPage').then((m) => ({
    default: m.RoleFormPage,
  })),
);
const SettingsPage = lazy(() =>
  import('@/pages/admin/settings/SettingsPage').then((m) => ({
    default: m.SettingsPage,
  })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({
    default: m.NotFoundPage,
  })),
);

function RouteFallback() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}

export function AppRoutes() {
  const isInitialized = useAppSelector((s) => s.auth.isInitialized);

  if (!isInitialized) {
    return <InitialAuthPage />;
  }

  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/auth" element={<AuthLayout />}>
            <Route path="login" element={<LoginPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="users" element={<UsersListPage />} />
            <Route path="products" element={<ProductsListPage />} />
            <Route path="products/create" element={<ProductFormPage />} />
            <Route path="products/import" element={<ProductImportPage />} />
            <Route path="products/:id" element={<ProductDetailPage />} />
            <Route path="products/:id/edit" element={<ProductFormPage />} />
            <Route path="sales" element={<SalesListPage />} />
            <Route path="sales/create" element={<SalesFormPage />} />
            <Route path="sales/import" element={<SalesImportPage />} />
            <Route path="sales/:id" element={<SalesDetailPage />} />
            <Route path="targets" element={<TargetsListPage />} />
            <Route path="activity-logs" element={<ActivityLogsListPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="roles" element={<RolesListPage />} />
            <Route path="roles/create" element={<RoleFormPage />} />
            <Route path="roles/:id" element={<RoleDetailPage />} />
            <Route path="roles/:id/edit" element={<RoleFormPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
