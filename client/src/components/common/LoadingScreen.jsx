import { motion } from 'framer-motion';

const LoadingScreen = ({ message = 'Loading...' }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-accent-50"
    >
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center"
        >
          <span className="text-white font-bold text-4xl">C</span>
        </motion.div>
        <div className="spinner spinner-lg mx-auto mb-4" />
        <p className="text-secondary-600 font-medium">{message}</p>
      </div>
    </motion.div>
  );
};

export default LoadingScreen;
