import { useState, useEffect, useCallback, createContext, useContext, type ReactNode } from 'react';

export type ToastType = 'success' | 'warning' | 'error';

interface Toast {
    id: number;
    type: ToastType;
    message: string;
    exiting?: boolean;
}

interface ToastContextType {
    showToast: (type: ToastType, message: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

let toastId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const removeToast = useCallback((id: number) => {
        setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t));
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 300);
    }, []);

    const showToast = useCallback((type: ToastType, message: string) => {
        const id = ++toastId;
        setToasts(prev => [...prev, { id, type, message }]);
        setTimeout(() => removeToast(id), 4000);
    }, [removeToast]);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="sa-toast-container">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className={`sa-toast sa-toast-${toast.type} ${toast.exiting ? 'exit' : ''}`}
                        onClick={() => removeToast(toast.id)}
                    >
                        <span>{toast.type === 'success' ? '✓' : toast.type === 'warning' ? '⚠' : '✕'}</span>
                        <span>{toast.message}</span>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within ToastProvider');
    }
    return context;
}
