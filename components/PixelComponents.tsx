import React from 'react';

// A retro-styled button
interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'warning';
  fullWidth?: boolean;
}

export const PixelButton: React.FC<PixelButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  const baseStyles = "relative inline-flex items-center justify-center px-4 py-2 border-b-4 border-r-4 border-black font-bold active:border-b-0 active:border-r-0 active:translate-y-1 active:translate-x-1 transition-all text-sm md:text-base";
  
  const colors = {
    primary: "bg-blue-400 hover:bg-blue-300 text-white border-blue-900",
    secondary: "bg-gray-200 hover:bg-gray-100 text-gray-900 border-gray-600",
    danger: "bg-red-500 hover:bg-red-400 text-white border-red-900",
    success: "bg-green-500 hover:bg-green-400 text-white border-green-900",
    warning: "bg-yellow-400 hover:bg-yellow-300 text-black border-yellow-800",
  };

  return (
    <button 
      className={`${baseStyles} ${colors[variant]} ${fullWidth ? 'w-full' : ''} ${className} disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0 disabled:active:translate-x-0 disabled:active:border-b-4 disabled:active:border-r-4`}
      {...props}
    >
      {children}
    </button>
  );
};

// A retro-styled card/container
interface PixelCardProps {
  children: React.ReactNode;
  title?: React.ReactNode;
  className?: string;
  color?: string;
}

export const PixelCard: React.FC<PixelCardProps> = ({ children, title, className = '', color = 'bg-white' }) => {
  return (
    <div className={`border-4 border-black shadow-[8px_8px_0_0_rgba(0,0,0,0.2)] ${color} p-4 ${className}`}>
      {title && (
        <h3 className="text-xl font-bold mb-4 border-b-4 border-black/10 pb-2 flex items-center gap-2">
           {title}
        </h3>
      )}
      {children}
    </div>
  );
};

// Retro Badge
export const PixelBadge: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = 'bg-gray-200' }) => {
  return (
    <span className={`${color} px-2 py-1 text-xs border-2 border-black font-bold inline-block`}>
      {children}
    </span>
  );
}

// Collapsible Section (Accordion)
interface AccordionProps {
    title: string;
    isOpen: boolean;
    onToggle: () => void;
    children: React.ReactNode;
    icon?: React.ReactNode;
    color?: string;
}

export const PixelAccordion: React.FC<AccordionProps> = ({ title, isOpen, onToggle, children, icon, color = 'bg-white' }) => {
    return (
        <div className={`border-4 border-black mb-4 shadow-[4px_4px_0_0_rgba(0,0,0,0.2)] ${color}`}>
            <button 
                onClick={onToggle}
                className="w-full text-left p-3 font-bold flex justify-between items-center hover:bg-black/5"
            >
                <div className="flex items-center gap-2">
                    {icon}
                    <span>{title}</span>
                </div>
                <span>{isOpen ? '[-]' : '[+]'}</span>
            </button>
            {isOpen && (
                <div className="p-4 border-t-4 border-black/10 bg-white/50">
                    {children}
                </div>
            )}
        </div>
    )
}
