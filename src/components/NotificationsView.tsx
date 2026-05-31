import { 
  Check, 
  Trash2, 
  AlertTriangle, 
  Clock, 
  Inbox,
  ShieldAlert,
  Info,
  ShoppingBag
} from 'lucide-react';
import { SystemNotification } from '../types';
import { Language } from '../translations';

interface NotificationsViewProps {
  notifications: SystemNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onQuickReplenishTrigger?: (notifMessage: string) => void;
  lang?: Language;
}

export default function NotificationsView({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
  lang = 'en'
}: NotificationsViewProps) {
  
  const unreadCount = notifications.filter(n => !n.read).length;

  const getSeverityBadge = (sev: 'low' | 'medium' | 'high') => {
    switch(sev) {
      case 'high':
        return 'bg-rose-100 dark:bg-rose-950/40 text-rose-800 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50';
      case 'medium':
        return 'bg-amber-150 dark:bg-amber-950/40 text-amber-900 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
    }
  };

  const getNotificationIconAndStyle = (type: 'LOW_STOCK' | 'EXPIRY' | 'DAMAGED' | 'SYSTEM' | 'PURCHASE') => {
    switch (type) {
      case 'LOW_STOCK':
        return {
          icon: <AlertTriangle className="h-5 w-5" />,
          styleClasses: 'bg-amber-50 dark:bg-amber-950/35 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50'
        };
      case 'EXPIRY':
        return {
          icon: <Clock className="h-5 w-5" />,
          styleClasses: 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50'
        };
      case 'DAMAGED':
        return {
          icon: <ShieldAlert className="h-5 w-5" />,
          styleClasses: 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50'
        };
      case 'SYSTEM':
        return {
          icon: <Info className="h-5 w-5" />,
          styleClasses: 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50'
        };
      case 'PURCHASE':
        return {
          icon: <ShoppingBag className="h-5 w-5" />,
          styleClasses: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-250 dark:border-emerald-900/50'
        };
      default:
        return {
          icon: <Inbox className="h-5 w-5" />,
          styleClasses: 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
        };
    }
  };

  return (
    <div id="notifications-view-container" className="space-y-6 max-w-3xl">
      
      {/* Notifications Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Alerts</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">View low stock levels and expiration warning details.</p>
        </div>

        <div className="flex gap-2.5">
          {unreadCount > 0 && (
            <button
              onClick={onMarkAllRead}
              style={{ minHeight: '44px' }}
              className="bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-805 flex items-center gap-1.5 cursor-pointer outline-none transition-colors"
            >
              <Check className="h-4 w-4 text-emerald-500" /> Read All ({unreadCount})
            </button>
          )}

          <button
            onClick={onClearAll}
            style={{ minHeight: '44px' }}
            className="bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900 text-rose-700 dark:text-rose-400 text-xs font-semibold px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 flex items-center gap-1.5 cursor-pointer outline-none transition-colors"
          >
            <Trash2 className="h-4 w-4" /> Clear Logs
          </button>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center flex flex-col items-center justify-center text-slate-400">
          <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-3 text-slate-350">
            <Inbox className="h-6 w-6" />
          </div>
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">No alerts</p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-sm mt-1">All current stock levels are safe.</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {notifications.map((n) => (
            <div 
              key={n.id}
              className={`p-4 rounded-2xl border transition-all hover:bg-slate-50/10 flex gap-4 ${
                n.read 
                  ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300' 
                  : 'bg-emerald-50/20 dark:bg-emerald-950/10 border-emerald-250 dark:border-emerald-900 text-slate-950 dark:text-slate-100 font-medium'
              }`}
            >
              {/* Type colored icon indicator */}
              {(() => {
                const config = getNotificationIconAndStyle(n.type);
                return (
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${config.styleClasses}`}>
                    {config.icon}
                  </div>
                );
              })()}

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-1.5 flex-wrap">
                  <h4 className="text-xs font-bold leading-normal truncate text-slate-900 dark:text-slate-100">{n.title}</h4>
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded font-mono uppercase shrink-0 ${getSeverityBadge(n.severity)}`}>
                    {n.severity} Alert
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{n.message}</p>

                {/* Date */}
                <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-mono pt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{new Date(n.date).toLocaleString()}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    {!n.read && (
                      <button 
                        onClick={() => onMarkRead(n.id)}
                        className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 font-bold uppercase tracking-wider outline-none cursor-pointer"
                      >
                        {lang === 'ml' ? 'വായിച്ചു' : 'Read'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
