import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Routes, Route, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';

import { getMe, logout } from './store/slices/authSlice';
import { socketService } from './services/socket.service';

// Layouts
import AuthLayout from './components/layouts/AuthLayout';
import DashboardLayout from './components/layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Messages from './pages/Messages';
import Teams from './pages/Teams';
import Projects from './pages/Projects';
import Documents from './pages/Documents';
import Files from './pages/Files';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// Components
import LoadingScreen from './components/common/LoadingScreen';
import CallModal from './components/features/calls/CallModal';

function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user, isLoading, token } = useSelector((state) => state.auth);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initApp = async () => {
      try {
        if (token) {
          await dispatch(getMe()).unwrap();
          socketService.connect(token);
        }
      } catch (error) {
        console.error('Failed to initialize app:', error);
        dispatch(logout());
      } finally {
        setIsInitialized(true);
      }
    };

    initApp();

    return () => {
      socketService.disconnect();
    };
  }, [dispatch, token]);

  const handleLogout = async () => {
    await dispatch(logout());
    socketService.disconnect();
    navigate('/login');
  };

  if (!isInitialized) {
    return <LoadingScreen message="Initializing CollabHub..." />;
  }

  return (
    <>
      <Toaster />
      <AnimatePresence>
        <Routes>
          {/* Public Routes */}
          <Route element={<AuthLayout />}>
            <Route
              path="/login"
              element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />}
            />
            <Route
              path="/register"
              element={isAuthenticated ? <Navigate to="/dashboard" /> : <Register />}
            />
          </Route>

          {/* Protected Routes */}
          <Route
            element={
              isAuthenticated ? (
                <DashboardLayout user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/login" />
              )
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/messages/:conversationId" element={<Messages />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/teams/:teamId" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:projectId" element={<Dashboard />} />
            <Route path="/documents" element={<Documents />} />
            <Route path="/documents/:documentId" element={<Documents />} />
            <Route path="/files" element={<Files />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/" element={<Navigate to="/dashboard" />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>

      {/* Global Call Modal */}
      <CallModal />
    </>
  );
}

export default App;
