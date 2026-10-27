import { useState } from 'react';
import { IconX } from './icons';

interface QuickActionsProps {
  onNavigate: (workspace: string) => void;
  onExport: () => void;
  onLockdown: () => void;
}

export default function QuickActions({ onNavigate, onExport, onLockdown }: QuickActionsProps) {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    {
      id: 'lockdown',
      label: 'Activate Lockdown',
      icon: '🔒',
      color: 'bg-red-500 hover:bg-red-600',
      action: onLockdown,
    },
    {
      id: 'recovery',
      label: 'Start Recovery',
      icon: '🚨',
      color: 'bg-orange-500 hover:bg-orange-600',
      action: () => onNavigate('recovery'),
    },
    {
      id: 'export',
      label: 'Export Data',
      icon: '💾',
      color: 'bg-blue-500 hover:bg-blue-600',
      action: onExport,
    },
    {
      id: 'investigate',
      label: 'View Events',
      icon: '🔍',
      color: 'bg-purple-500 hover:bg-purple-600',
      action: () => onNavigate('investigate'),
    },
  ];

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-ice text-ink-950 shadow-lg transition-all duration-300 flex items-center justify-center hover:scale-110 ${
          isOpen ? 'rotate-45' : ''
        }`}
        aria-label="Quick actions"
      >
        {isOpen ? <IconX size={24} /> : <span className="text-2xl">⚡</span>}
      </button>

      {/* Action Menu */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 flex flex-col gap-3">
          {actions.map((action, index) => (
            <button
              key={action.id}
              onClick={() => {
                action.action();
                setIsOpen(false);
              }}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg ${action.color} text-white shadow-lg transition-all duration-300 hover:scale-105 animate-in`}
              style={{
                animationDelay: `${index * 50}ms`,
                animation: 'slideInRight 0.3s ease-out forwards',
              }}
            >
              <span className="text-xl">{action.icon}</span>
              <span className="font-medium">{action.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
