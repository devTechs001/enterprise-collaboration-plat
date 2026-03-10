import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  FolderKanban,
  FileText,
  FolderOpen,
  Settings,
  User,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Plus,
} from 'lucide-react';

const DashboardLayout = ({ user, onLogout }) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Messages', href: '/messages', icon: MessageSquare },
    { name: 'Teams', href: '/teams', icon: Users },
    { name: 'Projects', href: '/projects', icon: FolderKanban },
    { name: 'Documents', href: '/documents', icon: FileText },
    { name: 'Files', href: '/files', icon: FolderOpen },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white shadow-md"
      >
        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <AnimatePresence>
        {(sidebarOpen || mobileMenuOpen) && (
          <>
            {/* Backdrop for mobile */}
            {mobileMenuOpen && (
              <div
                className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                onClick={() => setMobileMenuOpen(false)}
              />
            )}

            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`fixed top-0 left-0 h-full bg-white shadow-soft-lg z-50 
                ${mobileMenuOpen ? 'w-72' : sidebarOpen ? 'w-64' : 'w-20'}
                hidden lg:block`}
            >
              {/* Logo */}
              <div className="h-16 flex items-center justify-between px-4 border-b border-secondary-100">
                <motion.div
                  className="flex items-center gap-3"
                  animate={{ opacity: sidebarOpen ? 1 : 0 }}
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">C</span>
                  </div>
                  {sidebarOpen && (
                    <span className="font-bold text-xl gradient-text">CollabHub</span>
                  )}
                </motion.div>
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="p-2 rounded-lg hover:bg-secondary-50 transition-colors"
                >
                  {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
                </button>
              </div>

              {/* Navigation */}
              <nav className="p-4 space-y-1">
                {navigation.map((item) => {
                  const isActive = location.pathname === item.href;
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200
                        ${isActive
                          ? 'bg-primary-50 text-primary-600 font-medium'
                          : 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900'
                        }
                        ${!sidebarOpen && 'justify-center'}
                      `}
                    >
                      <Icon size={20} />
                      {sidebarOpen && <span>{item.name}</span>}
                      {isActive && sidebarOpen && (
                        <motion.div
                          layoutId="activeNav"
                          className="absolute left-0 w-1 h-6 bg-primary-500 rounded-r-full"
                        />
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* New button */}
              {sidebarOpen && (
                <div className="absolute bottom-32 left-4 right-4">
                  <button className="w-full btn-primary flex items-center justify-center gap-2">
                    <Plus size={18} />
                    <span>New</span>
                  </button>
                </div>
              )}

              {/* User profile */}
              <div className="absolute bottom-0 left-0 right-4 p-4 border-t border-secondary-100">
                <Link
                  to="/profile"
                  className={`flex items-center gap-3 p-2 rounded-xl hover:bg-secondary-50 transition-colors
                    ${!sidebarOpen && 'justify-center'}
                  `}
                >
                  <img
                    src={user?.avatar?.url || `https://ui-avatars.com/api/?name=${user?.displayName || user?.username}`}
                    alt={user?.displayName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  {sidebarOpen && (
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-secondary-900 truncate">
                        {user?.displayName || user?.username}
                      </p>
                      <p className="text-xs text-secondary-500 truncate">{user?.email}</p>
                    </div>
                  )}
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'}`}>
        {/* Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur-lg border-b border-secondary-100">
          <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
            {/* Search */}
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" size={18} />
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-secondary-200 
                    focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
                />
              </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2">
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="relative p-2 rounded-xl hover:bg-secondary-50 transition-colors"
                >
                  <Bell size={20} className="text-secondary-600" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger-500 rounded-full" />
                </button>

                <AnimatePresence>
                  {notificationsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-soft-lg border border-secondary-100 overflow-hidden"
                    >
                      <div className="p-4 border-b border-secondary-100 flex items-center justify-between">
                        <h3 className="font-semibold text-secondary-900">Notifications</h3>
                        <button className="text-sm text-primary-500 hover:text-primary-600">
                          Mark all read
                        </button>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        <div className="p-4 text-center text-secondary-500">
                          No new notifications
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Settings */}
              <Link
                to="/settings"
                className="p-2 rounded-xl hover:bg-secondary-50 transition-colors"
              >
                <Settings size={20} className="text-secondary-600" />
              </Link>

              {/* Logout */}
              <button
                onClick={onLogout}
                className="p-2 rounded-xl hover:bg-danger-50 transition-colors group"
              >
                <LogOut size={20} className="text-secondary-600 group-hover:text-danger-500" />
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
