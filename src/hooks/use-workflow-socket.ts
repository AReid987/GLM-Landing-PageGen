'use client';

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface WorkflowProgressUpdate {
  workflowId: string;
  stepNumber: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'AWAITING_FEEDBACK' | 'FAILED';
  progress: number;
  message?: string;
  result?: string;
}

export const useWorkflowSocket = (workflowId?: string) => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [progress, setProgress] = useState<WorkflowProgressUpdate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    // Initialize socket connection
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000', {
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      setError(null);
      console.log('Connected to WebSocket server');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from WebSocket server');
    });

    socket.on('connect_error', (err) => {
      setError(err.message);
      setIsConnected(false);
      console.error('WebSocket connection error:', err);
    });

    // Workflow progress events
    socket.on('workflow-progress', (update: WorkflowProgressUpdate) => {
      if (update.workflowId === workflowId) {
        setProgress(update);
      }
    });

    socket.on('workflow-completed', (data: { workflowId: string; result: any }) => {
      if (data.workflowId === workflowId) {
        setCompleted(true);
        setProgress(null);
      }
    });

    socket.on('workflow-error', (data: { workflowId: string; error: string }) => {
      if (data.workflowId === workflowId) {
        setError(data.error);
      }
    });

    // Subscribe to workflow if ID is provided
    if (workflowId) {
      socket.emit('subscribe-workflow', workflowId);
    }

    // Cleanup on unmount
    return () => {
      if (workflowId) {
        socket.emit('unsubscribe-workflow', workflowId);
      }
      socket.disconnect();
    };
  }, [workflowId]);

  const sendProgress = (update: WorkflowProgressUpdate) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('workflow-progress', update);
    }
  };

  const clearError = () => setError(null);
  const clearProgress = () => setProgress(null);
  const resetCompleted = () => setCompleted(false);

  return {
    isConnected,
    progress,
    error,
    completed,
    sendProgress,
    clearError,
    clearProgress,
    resetCompleted,
  };
};