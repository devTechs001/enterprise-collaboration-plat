import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { MapPin, Link as LinkIcon, Calendar } from 'lucide-react';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Cover & Avatar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-0 overflow-hidden"
      >
        <div className="h-48 bg-gradient-to-r from-primary-500 via-primary-600 to-accent-500" />
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end -mt-12 gap-4">
            <img
              src={user?.avatar?.url || `https://ui-avatars.com/api/?name=${user?.displayName}&size=128`}
              alt={user?.displayName}
              className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover"
            />
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-secondary-900">{user?.displayName || user?.username}</h1>
              <p className="text-secondary-500">@{user?.username}</p>
            </div>
            <button className="btn-primary">Edit Profile</button>
          </div>
        </div>
      </motion.div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* About */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card"
        >
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">About</h2>
          <p className="text-secondary-600">
            {user?.bio || 'No bio yet. Add a short description about yourself.'}
          </p>
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card"
        >
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">Information</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-secondary-600">
              <MapPin size={18} />
              <span>Location not set</span>
            </div>
            <div className="flex items-center gap-3 text-secondary-600">
              <LinkIcon size={18} />
              <span>Website not set</span>
            </div>
            <div className="flex items-center gap-3 text-secondary-600">
              <Calendar size={18} />
              <span>Joined {new Date(user?.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">Statistics</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Projects', value: '12' },
            { label: 'Tasks', value: '48' },
            { label: 'Documents', value: '24' },
            { label: 'Teams', value: '5' },
          ].map((stat) => (
            <div key={stat.label} className="text-center p-4 rounded-xl bg-secondary-50">
              <p className="text-2xl font-bold text-secondary-900">{stat.value}</p>
              <p className="text-sm text-secondary-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
