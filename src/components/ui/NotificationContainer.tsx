import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';

type NotificationType = 'success' | 'error' | 'warning' | 'info';

const iconMap = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const bgColorMap = {
  success: 'bg-green-50 border-l-4 border-green-500',
  error: 'bg-red-50 border-l-4 border-red-500',
  warning: 'bg-yellow-50 border-l-4 border-yellow-500',
  info: 'bg-blue-50 border-l-4 border-blue-500',
};

const textColorMap = {
  success: 'text-green-800',
  error: 'text-red-800',
  warning: 'text-yellow-800',
  info: 'text-blue-800',
};

const NotificationItem: React.FC<{
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  onClose: (id: string) => void;
  autoClose?: number;
}> = ({ id, title, message, type, onClose, autoClose = 5000 }) => {
  const [isVisible, setIsVisible] = useState(true);
  const Icon = iconMap[type];
  const bgColor = bgColorMap[type];
  const textColor = textColorMap[type];

  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        handleClose();
      }, autoClose);

      return () => clearTimeout(timer);
    }
  }, [autoClose]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose(id), 300); // Wait for animation to complete
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, x: 100, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 100, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={`fixed top-4 right-4 z-[9999] w-80 p-4 rounded-lg shadow-xl ${bgColor} ${textColor} border border-gray-200`}
          role="alert"
        >
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <Icon className={`h-5 w-5 ${textColor}`} />
            </div>
            <div className="ml-3 w-0 flex-1 pt-0.5">
              <h3 className="text-sm font-medium">{title}</h3>
              <p className="mt-1 text-sm opacity-90">{message}</p>
            </div>
            <div className="ml-4 flex-shrink-0 flex">
              <button
                onClick={handleClose}
                className="inline-flex text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded"
              >
                <span className="sr-only">Close</span>
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const NotificationContainer: React.FC = () => {
  const { notifications, removeNotification } = useNotifications();
  
  // Only show the 3 most recent notifications to avoid cluttering the screen
  const recentNotifications = notifications
    .filter(n => n.autoClose !== false) // Only show auto-close enabled notifications
    .slice(0, 3) // Show max 3 notifications at a time
    .map(n => ({
      ...n,
      // Convert boolean autoClose to number (true becomes 5000ms, false is already filtered out)
      autoClose: typeof n.autoClose === 'boolean' ? 5000 : (n.autoClose || 5000)
    }));

  return (
    <div className="fixed top-0 right-0 z-[9998] p-4 space-y-2">
      {recentNotifications.map((notification, index) => (
        <div key={notification.id} className="pointer-events-auto" style={{ transform: `translateY(${index * 10}px)` }}>
          <NotificationItem
            id={notification.id}
            title={notification.title}
            message={notification.message}
            type={notification.type || 'info'}
            autoClose={notification.autoClose}
            onClose={removeNotification}
          />
        </div>
      ))}
    </div>
  );
};

export default NotificationContainer;
