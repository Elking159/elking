import { useApp } from '../context/AppContext';

const Notifications = () => {
  const { notifications } = useApp();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-50 space-y-2">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`
            card animate-slide-in-right max-w-sm
            ${notification.type === 'success' ? 'border-l-4 border-green-500' : ''}
            ${notification.type === 'error' ? 'border-l-4 border-red-500' : ''}
            ${notification.type === 'info' ? 'border-l-4 border-blue-500' : ''}
          `}
        >
          <p className="font-semibold text-sm">{notification.message}</p>
          <p className="text-xs text-gray-500 mt-1">
            {notification.timestamp.toLocaleTimeString()}
          </p>
        </div>
      ))}
    </div>
  );
};

export default Notifications;
