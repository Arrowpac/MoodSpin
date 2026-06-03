import React, { createContext, useContext, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';

const ToastContext = createContext();

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }) {
  const addToast = useCallback((message, type = 'error') => {
    const toastStyle = {
      background: '#1A1F24',
      color: '#E5E7EB',
      border: type === 'success' ? '1px solid #1DB954' : '1px solid #ef4444',
      borderRadius: '16px',
      padding: '16px',
      fontSize: '14px',
      fontWeight: '500',
    };

    if (type === 'success') {
      toast.success(message, {
        style: toastStyle,
        iconTheme: {
          primary: '#1DB954',
          secondary: '#1A1F24',
        },
      });
    } else {
      toast.error(message, {
        style: toastStyle,
      });
    }
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <Toaster 
        position="bottom-center" 
        reverseOrder={false} 
        toastOptions={{
          duration: 4000,
          className: 'backdrop-blur-md',
        }}
      />
    </ToastContext.Provider>
  );
}
