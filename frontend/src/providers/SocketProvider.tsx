'use client';

import { createContext, useContext, useEffect, ReactNode } from 'react';
import { getSocket, disconnectSocket } from '@/lib/socket';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/useAuthStore';
import { Bell } from 'lucide-react';

interface SocketContextType {
  socket: any;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export function SocketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) {
      disconnectSocket();
      return;
    }

    const socket = getSocket();

    socket.on('newExam', (data: any) => {
      toast.info(`Có bài thi mới: ${data.title}`, {
        icon: <Bell className="w-4 h-4 text-blue-600" />,
        duration: 5000,
      });
    });

    return () => {
      // We don't necessarily want to disconnect on every re-render, 
      // but we should cleanup listeners
      socket.off('newExam');
    };
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket: user ? getSocket() : null }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
