import React, { useState, useEffect, useRef } from 'react';
import { Lock, X, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from './Button';

interface PinDialogProps {
  isOpen: boolean;
  title?: string;
  onClose: () => void;
  onSubmit: (pin: string) => void;
  error?: string | null;
}

export const PinDialog: React.FC<PinDialogProps> = ({ 
  isOpen, 
  title = "Enter Security PIN", 
  onClose, 
  onSubmit,
  error
}) => {
  const [pin, setPin] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (pin.length === 4) {
      onSubmit(pin);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="bg-white dark:bg-gray-800 w-full max-w-xs rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 flex flex-col items-center">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-colors ${error ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400'}`}>
            {error ? <AlertCircle size={24} /> : <Lock size={24} />}
          </div>
          
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 text-center">
            {title}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-6">
            Please enter the 4-digit PIN to continue.
          </p>

          <form onSubmit={handleSubmit} className="w-full">
            <div className="flex justify-center mb-2">
              <input
                ref={inputRef}
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setPin(val);
                }}
                className={`w-32 text-center text-3xl tracking-[0.5em] font-bold py-2 bg-transparent border-b-2 outline-none placeholder-gray-300 transition-colors ${error ? 'border-red-500 text-red-600' : 'border-gray-300 dark:border-gray-600 focus:border-indigo-500 text-gray-800 dark:text-white'}`}
                placeholder="••••"
              />
            </div>

            {error && (
              <div className="mb-4 text-xs text-red-500 text-center font-medium animate-in slide-in-from-top-1">
                {error}
              </div>
            )}
            
            {!error && <div className="mb-6" />}

            <div className="flex gap-3">
              <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button 
                type="submit" 
                variant="primary" 
                disabled={pin.length !== 4} 
                className="flex-1"
                icon={<ArrowRight size={16} />}
              >
                Enter
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};