import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  Users,
  FolderKanban,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);

  const stats = [
    { name: 'Messages', value: '1,234', change: '+12%', icon: MessageSquare, color: 'primary' },
    { name: 'Teams', value: '8', change: '+2', icon: Users, color: 'success' },
    { name: 'Projects', value: '12', change: '+3', icon: FolderKanban, color: 'warning' },
    { name: 'Documents', value: '45', change: '+8', icon: FileText, color: 'accent' },
  ];

  const recentActivity = [
    { type: 'message', user: 'John Doe', action: 'sent a message in', target: 'General', time: '2m ago' },
    { type: 'task', user: 'Jane Smith', action: 'completed task', target: 'Design Review', time: '15m ago' },
    { type: 'file', user: 'Mike Johnson', action: 'uploaded a file to', target: 'Project Alpha', time: '1h ago' },
    { type: 'mention', user: 'Sarah Wilson', action: 'mentioned you in', target: 'Discussion', time: '2h ago' },
  ];

  const tasks = [
    { title: 'Review PR #123', project: 'Website Redesign', priority: 'high', dueDate: 'Today' },
    { title: 'Update documentation', project: 'API v2', priority: 'medium', dueDate: 'Tomorrow' },
    { title: 'Team meeting prep', project: 'Q1 Planning', priority: 'low', dueDate: 'Wed' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-primary-500 via-primary-600 to-accent-500 rounded-2xl p-6 text-white"
      >
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user?.displayName || user?.username}! 👋
        </h1>
        <p className="opacity-90">
          Here's what's happening with your projects today.
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-${stat.color}-100`}>
                  <Icon size={20} className={`text-${stat.color}-500`} />
                </div>
                <span className="text-sm font-medium text-success-600">{stat.change}</span>
              </div>
              <p className="text-2xl font-bold text-secondary-900">{stat.value}</p>
              <p className="text-sm text-secondary-500">{stat.name}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 card"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900">Recent Activity</h2>
            <button className="text-sm text-primary-500 hover:text-primary-600 font-medium">
              View all
            </button>
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start gap-3 p-3 rounded-xl hover:bg-secondary-50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-600 font-semibold text-sm">
                    {activity.user.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-secondary-900">
                    <span className="font-medium">{activity.user}</span>{' '}
                    <span className="text-secondary-600">{activity.action}</span>{' '}
                    <span className="font-medium text-primary-500">{activity.target}</span>
                  </p>
                  <p className="text-xs text-secondary-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Tasks */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900">My Tasks</h2>
            <button className="text-sm text-primary-500 hover:text-primary-600 font-medium">
              View all
            </button>
          </div>
          <div className="space-y-3">
            {tasks.map((task, index) => (
              <div
                key={index}
                className="p-3 rounded-xl border border-secondary-100 hover:border-primary-200 hover:bg-primary-50/50 transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-secondary-900 truncate">{task.title}</p>
                    <p className="text-xs text-secondary-500 mt-1">{task.project}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                    task.priority === 'high' ? 'bg-danger-100 text-danger-700' :
                    task.priority === 'medium' ? 'bg-warning-100 text-warning-700' :
                    'bg-success-100 text-success-700'
                  }`}>
                    {task.priority}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Clock size={12} className="text-secondary-400" />
                  <span className="text-xs text-secondary-500">Due {task.dueDate}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="card"
      >
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { name: 'New Message', icon: MessageSquare, color: 'primary' },
            { name: 'New Project', icon: FolderKanban, color: 'success' },
            { name: 'New Document', icon: FileText, color: 'warning' },
            { name: 'Invite Team', icon: Users, color: 'accent' },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.name}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-secondary-100 hover:border-primary-200 hover:bg-primary-50 transition-all"
              >
                <div className={`p-3 rounded-xl bg-${action.color}-100`}>
                  <Icon size={20} className={`text-${action.color}-500`} />
                </div>
                <span className="text-sm font-medium text-secondary-700">{action.name}</span>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
