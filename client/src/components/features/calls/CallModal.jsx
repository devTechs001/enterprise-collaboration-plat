import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mic, Video, Monitor, Headphones } from 'lucide-react';

const CallModal = () => {
  const [callState, setCallState] = useState('idle'); // idle, calling, connected, ended

  return (
    <AnimatePresence>
      {callState !== 'idle' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-secondary-900/90 backdrop-blur-sm z-modal flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-3xl overflow-hidden max-w-4xl w-full shadow-soft-lg"
          >
            {/* Video Area */}
            <div className="relative bg-secondary-900 aspect-video">
              {/* Remote Video */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                  <span className="text-white text-4xl font-bold">JD</span>
                </div>
              </div>
              
              {/* Local Video */}
              <div className="absolute bottom-4 right-4 w-48 h-36 bg-secondary-800 rounded-xl overflow-hidden shadow-lg">
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-secondary-700 flex items-center justify-center">
                    <span className="text-secondary-400 text-sm">You</span>
                  </div>
                </div>
              </div>

              {/* Call Info */}
              <div className="absolute top-4 left-4 text-white">
                <h3 className="text-lg font-semibold">John Doe</h3>
                <p className="text-sm opacity-75">
                  {callState === 'calling' ? 'Calling...' : callState === 'connected' ? '00:00' : 'Ended'}
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="p-6">
              <div className="flex items-center justify-center gap-4">
                <button className="p-4 rounded-full bg-secondary-100 hover:bg-secondary-200 transition-colors">
                  <Mic size={24} className="text-secondary-700" />
                </button>
                <button className="p-4 rounded-full bg-secondary-100 hover:bg-secondary-200 transition-colors">
                  <Video size={24} className="text-secondary-700" />
                </button>
                <button className="p-4 rounded-full bg-danger-500 hover:bg-danger-600 transition-colors text-white">
                  <Headphones size={24} />
                </button>
                <button
                  onClick={() => setCallState('idle')}
                  className="p-4 rounded-full bg-danger-500 hover:bg-danger-600 transition-colors text-white"
                >
                  <X size={24} />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CallModal;
