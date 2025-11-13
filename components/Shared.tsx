import React, { ReactNode, useState, useEffect } from 'react';
import { X, Copy } from 'lucide-react';
import { useData } from '../contexts';
import { Patient } from '../types';
import { formatCurrency } from '../utils';

// Button
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}
export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', size = 'md', className = '', ...props }) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  const variantStyles = {
    primary: 'bg-primary text-white hover:bg-blue-700 focus:ring-primary',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-400',
    danger: 'bg-danger text-white hover:bg-red-600 focus:ring-danger',
    ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 focus:ring-primary',
  };
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

// Input
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: ReactNode;
}
export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ label, icon, className, ...props }, ref) => {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
      <div className="relative">
        {icon && <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">{icon}</div>}
        <input ref={ref} className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm ${icon ? 'pl-10' : ''} ${className}`} {...props} />
      </div>
    </div>
  );
});

// Card
interface CardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  actions?: ReactNode;
}
export const Card: React.FC<CardProps> = ({ children, className = '', title, actions }) => {
  return (
    <div className={`bg-white rounded-xl shadow-md overflow-hidden ${className}`}>
      {(title || actions) && (
        <div className="p-4 sm:p-6 border-b border-gray-200 flex justify-between items-center">
          {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="p-4 sm:p-6">{children}</div>
    </div>
  );
};

// Modal
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}
export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer, size = 'md' }) => {
  if (!isOpen) return null;
  const sizeClasses = {
    sm: 'sm:max-w-sm',
    md: 'sm:max-w-md',
    lg: 'sm:max-w-2xl',
    xl: 'sm:max-w-4xl',
  };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className={`bg-white rounded-lg shadow-xl w-full ${sizeClasses[size]} animate-scale-in transform transition-all`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>
        <div className="p-6 max-h-[70vh] overflow-y-auto">{children}</div>
        {footer && <div className="flex items-center justify-end p-4 border-t gap-2">{footer}</div>}
      </div>
    </div>
  );
};

// Badge
interface BadgeProps {
    children: ReactNode;
    color?: 'blue' | 'green' | 'yellow' | 'red' | 'gray';
    className?: string;
}
export const Badge: React.FC<BadgeProps> = ({ children, color = 'gray', className }) => {
    const colorClasses = {
        blue: 'bg-blue-100 text-blue-800',
        green: 'bg-green-100 text-green-800',
        yellow: 'bg-yellow-100 text-yellow-800',
        red: 'bg-red-100 text-red-800',
        gray: 'bg-gray-100 text-gray-800',
    };

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClasses[color]} ${className}`}>
            {children}
        </span>
    );
};

export const ManualBulkSendModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    title: string;
    targets: Array<{ patient: Patient, message: string }>;
}> = ({ isOpen, onClose, title, targets }) => {
    
    const handleCopyAll = () => {
        const textToCopy = targets.map(t => `${t.patient.phone}\n${t.message}`).join('\n\n');
        navigator.clipboard.writeText(textToCopy);
        alert(`${targets.length} ta xabar nusxalandi.`);
    };

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} size="xl">
            <div className="space-y-4">
                <div className="p-4 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg">
                    <p className="font-semibold text-blue-800">Qo'lda yuborish</p>
                    <p className="text-sm text-blue-700 mt-1">
                        Bu xabarlarni Telegram, SMS yoki boshqa messenjerlar orqali yuborishingiz mumkin. Har bir xabar ostidagi "Nusxalash" tugmasini bosing yoki barchasini bir marta nusxalash uchun yuqoridagi tugmadan foydalaning.
                    </p>
                </div>
                <div className="flex justify-end">
                    <Button onClick={handleCopyAll}>
                        <Copy size={16} className="mr-2" />
                        Barchasini nusxalash
                    </Button>
                </div>
                <div className="max-h-[50vh] overflow-y-auto space-y-3 p-2 bg-gray-50 rounded-lg">
                    {targets.length > 0 ? targets.map(({ patient, message }, index) => (
                        <div key={index} className="p-3 bg-white rounded-md shadow-sm border">
                            <div className="flex justify-between items-center mb-2">
                                <div>
                                    <p className="font-semibold">{patient.fullName}</p>
                                    <p className="text-sm text-gray-500">{patient.phone}</p>
                                </div>
                                <Button variant="secondary" size="sm" onClick={() => navigator.clipboard.writeText(message)}>
                                    <Copy size={14} className="mr-1" />
                                    Nusxalash
                                </Button>
                            </div>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{message}</p>
                        </div>
                    )) : (
                        <p className="text-center text-gray-500 py-8">Yuborish uchun xabarlar yo'q.</p>
                    )}
                </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-4 border-t">
                <Button variant="secondary" onClick={onClose}>Yopish</Button>
            </div>
        </Modal>
    );
};