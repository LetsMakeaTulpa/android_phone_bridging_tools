import { useEffect, useState } from 'react';
import { IconX } from './icons';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
}

let addNotificationGlobal: ((notification: Omit<Notification, 'id'>) => void) | null = null;

export function notify(notification: Omit<Notification, 'id'>) {
  if (addNotificationGlobal) {
    addNotificationGlobal(notification);
  }
}

export default function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newNotification = { ...notification, id };
    setNotifications(prev => [...prev, newNotification]);

    const duration = notification.duration || 5000;
    setTimeout(() => {
      removeNotification(id);
    }, duration);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  useEffect(() => {
    addNotificationGlobal = addNotification;
    return () => {
      addNotificationGlobal = null;
    };
  }, []);

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 'success': return '✓';
      case 'error': return '✕';
      case 'warning': return '⚠';
      case 'info': return 'ℹ';
    }
  };

  const getColor = (type: NotificationType) => {
    switch (type) {
      case 'success': return 'border-ice bg-ice/10 text-ice';
      case 'error': return 'border-red-500 bg-red-500/10 text-red-500';
      case 'warning': return 'border-orange-500 bg-orange-500/10 text-orange-500';
      case 'info': return 'border-blue-500 bg-blue-500/10 text-blue-500';
    }
  };

  return (
    <>
      {children}
      <div className="fixed top-4 right-4 z-[200] flex flex-col gap-2 max-w-sm">
        {notifications.map(notification => (
          <div
            key={notification.id}
            className={`border-2 rounded-lg p-4 shadow-lg animate-in ${getColor(notification.type)}`}
            style={{ animation: 'slideInRight 0.3s ease-out' }}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl font-bold">{getIcon(notification.type)}</span>
              <div className="flex-1">
                <div className="font-semibold">{notification.title}</div>
                {notification.message && (
                  <div className="text-sm mt-1 opacity-80">{notification.message}</div>
                )}
              </div>
              <button
                onClick={() => removeNotification(notification.id)}
                className="opacity-60 hover:opacity-100 transition-opacity"
              >
                <IconX size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
