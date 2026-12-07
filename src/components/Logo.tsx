import React from 'react';
import Image from 'next/image';

interface LogoProps {
  className?: string;
  compact?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = '', compact = false }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <Image
        src="/logo-disk.jpg"
        alt="Mundo das Bebidas"
        width={compact ? 32 : 40}
        height={compact ? 32 : 40}
        className="rounded-lg border border-slate-200 object-cover shrink-0"
        priority
      />
      <div className="min-w-0">
        <p className="text-sm font-bold text-slate-900 tracking-tight truncate leading-tight">
          Mundo das Bebidas
        </p>
        <p className="text-[11px] font-medium text-slate-500 leading-tight">
          Gestão & PDV
        </p>
      </div>
    </div>
  );
};

export default Logo;
