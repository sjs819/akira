import React from 'react';
import { Menu, Activity } from 'lucide-react';

interface MobileHeaderProps {
  onOpenLeft: () => void;
  onToggleRight: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({ onOpenLeft, onToggleRight }) => (
  <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-hex-border bg-hex-dark">
    <button onClick={onOpenLeft} className="text-hex-muted">
      <Menu size={20} />
    </button>
    <div className="flex items-center gap-2">
      <span className="text-hex-red text-sm font-bold">H</span>
      <span className="text-sm font-bold">AKIRA</span>
    </div>
    <button onClick={onToggleRight} className="text-hex-muted">
      <Activity size={20} />
    </button>
  </div>
);

