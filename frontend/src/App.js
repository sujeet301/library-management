import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import StudentDashboard from './pages/StudentDashboard';
import LibrarianDashboard from './pages/LibrarianDashboard';

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/login"  element={!user ? <Login />  : <Navigate to={user.role === 'librarian' ? '/librarian' : '/student'} replace />} />
        <Route path="/signup" element={!user ? <Signup /> : <Navigate to={user.role === 'librarian' ? '/librarian' : '/student'} replace />} />

        {/* Protected - Student */}
        <Route path="/student" element={
          <ProtectedRoute role="student">
            <StudentDashboard />
          </ProtectedRoute>
        } />

        {/* Protected - Librarian */}
        <Route path="/librarian" element={
          <ProtectedRoute role="librarian">
            <LibrarianDashboard />
          </ProtectedRoute>
        } />

        {/* Default redirect */}
        <Route path="*" element={
          user
            ? <Navigate to={user.role === 'librarian' ? '/librarian' : '/student'} replace />
            : <Navigate to="/login" replace />
        } />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
