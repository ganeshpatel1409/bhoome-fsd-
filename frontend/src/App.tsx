import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ParcelDetails from './pages/ParcelDetails';
import ReviewQueue from './pages/ReviewQueue';
import UniversalMap from './pages/UniversalMap';
import AdminRegister from './pages/AdminRegister';

const queryClient = new QueryClient();

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex flex-col h-screen items-center justify-center p-8 text-center bg-slate-50">
        <h1 className="text-4xl font-bold text-red-700 mb-4">403 Forbidden</h1>
        <p className="text-lg text-slate-600 mb-6">You do not have permission to view this page.</p>
        <a href="/" className="px-4 py-2 bg-bhoome-navy text-white rounded hover:bg-slate-800 transition">Return Home</a>
      </div>
    );
  }

  return <>{children}</>;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            
            <Route path="/app" element={<Layout />}>
              <Route index element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="parcels/:ulpin" element={
                <ProtectedRoute>
                  <ParcelDetails />
                </ProtectedRoute>
              } />
              <Route path="review-queue" element={
                <ProtectedRoute allowedRoles={["Revenue Officer", "Surveyor", "Registrar", "Municipality Officer", "System Admin"]}>
                  <ReviewQueue />
                </ProtectedRoute>
              } />
              <Route path="admin/map" element={
                <ProtectedRoute allowedRoles={["System Admin", "Revenue Officer", "Surveyor", "Registrar", "Municipality Officer"]}>
                  <UniversalMap />
                </ProtectedRoute>
              } />
              <Route path="admin/register" element={
                <ProtectedRoute allowedRoles={["System Admin", "Revenue Officer", "Registrar"]}>
                  <AdminRegister />
                </ProtectedRoute>
              } />
            </Route>

          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
