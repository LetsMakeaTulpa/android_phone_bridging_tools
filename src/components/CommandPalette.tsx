import { useState, useEffect, useRef } from 'react';
import { IconX } from './icons';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (workspace: string) => void;
}

interface Command {
  id: string;
  label: string;
  description: string;
  icon: string;
  action: () => void;
  shortcut?: string;
}

export default function CommandPalette({ isOpen, onClose, onNavigate }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: Command[] = [
    {
      id: 'overview',
      label: 'Go to Overview',
      description: 'View security dashboard',
      icon: '📊',
      action: () => onNavigate('overview'),
      shortcut: '1',
    },
    {
      id: 'guard',
      label: 'Go to Guard',
      description: 'Security checklist',
      icon: '🛡️',
      action: () => onNavigate('guard'),
      shortcut: '2',
    },
    {
      id: 'recovery',
      label: 'Go to Recovery',
      description: 'Stolen device workflow',
      icon: '🚨',
      action: () => onNavigate('recovery'),
      shortcut: '3',
    },
    {
      id: 'lockdown',
      label: 'Go to Lockdown',
      description: 'Anti-theft controls',
      icon: '🔒',
      action: () => onNavigate('lockdown'),
      shortcut: '4',
    },
    {
      id: 'device',
      label: 'Go to Device',
      description: 'Device information',
      icon: '📱',
      action: () => onNavigate('device'),
      shortcut: '5',
    },
    {
      id: 'investigate',
      label: 'Go to Investigate',
      description: 'Security events',
      icon: '🔍',
      action: () => onNavigate('investigate'),
      shortcut: '6',
    },
    {
      id: 'evidence',
      label: 'Go to Evidence',
      description: 'Encrypted vault',
      icon: '📁',
      action: () => onNavigate('evidence'),
      shortcut: '7',
    },
    {
      id: 'settings',
      label: 'Go to Settings',
      description: 'Configuration',
      icon: '⚙️',
      action: () => onNavigate('settings'),
      shortcut: '8',
    },
    {
      id: 'export-data',
      label: 'Export All Data',
      description: 'Download security events and logs',
      icon: '💾',
      action: () => {
        const events = localStorage.getItem('tether:events');
        if (events) {
          const blob = new Blob([events], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `tether-export-${Date.now()}.json`;
          a.click();
          URL.revokeObjectURL(url);
        }
        onClose();
      },
    },
    {
      id: 'clear-data',
      label: 'Clear All Data',
      description: 'Reset TETHER to factory state',
      icon: '🗑️',
      action: () => {
        if (confirm('Are you sure? This will delete all data.')) {
          localStorage.clear();
          window.location.reload();
        }
        onClose();
      },
    },
    {
      id: 'help',
      label: 'Open Help Center',
      description: 'View guides and documentation',
      icon: '❓',
      action: () => {
        // Help center is handled separately
        onClose();
      },
    },
  ];

  const filteredCommands = commands.filter(cmd =>
    cmd.label.toLowerCase().includes(query.toLowerCase()) ||
    cmd.description.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredCommands, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh] bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-2xl bg-ink-900 border-2 border-ice/30 rounded-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-ice/20">
          <span className="text-2xl">🔍</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search..."
            className="flex-1 bg-transparent text-fog text-lg outline-none placeholder:text-slate/50"
          />
          <button onClick={onClose} className="text-slate hover:text-ice transition-colors">
            <IconX size={20} />
          </button>
        </div>

        {/* Commands List */}
        <div className="max-h-[60vh] overflow-y-auto">
          {filteredCommands.length === 0 ? (
            <div className="px-4 py-12 text-center text-slate">
              <p className="text-lg mb-2">No commands found</p>
              <p className="text-sm">Try a different search term</p>
            </div>
          ) : (
            <div className="py-2">
              {filteredCommands.map((cmd, index) => (
                <button
                  key={cmd.id}
                  onClick={cmd.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors ${
                    index === selectedIndex
                      ? 'bg-ice/10 border-l-2 border-ice'
                      : 'hover:bg-ink-800 border-l-2 border-transparent'
                  }`}
                >
                  <span className="text-2xl">{cmd.icon}</span>
                  <div className="flex-1">
                    <div className="text-fog font-medium">{cmd.label}</div>
                    <div className="text-sm text-slate">{cmd.description}</div>
                  </div>
                  {cmd.shortcut && (
                    <kbd className="px-2 py-1 text-xs font-mono bg-ink-800 border border-ice/30 rounded text-ice">
                      {cmd.shortcut}
                    </kbd>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-ice/20 flex items-center justify-between text-xs text-slate">
          <div className="flex items-center gap-4">
            <span><kbd className="px-1.5 py-0.5 bg-ink-800 border border-ice/30 rounded">↑↓</kbd> Navigate</span>
            <span><kbd className="px-1.5 py-0.5 bg-ink-800 border border-ice/30 rounded">↵</kbd> Select</span>
            <span><kbd className="px-1.5 py-0.5 bg-ink-800 border border-ice/30 rounded">esc</kbd> Close</span>
          </div>
          <span>{filteredCommands.length} commands</span>
        </div>
      </div>
    </div>
  );
}
