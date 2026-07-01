import { Server } from 'socket.io';

interface WorkflowProgressUpdate {
  workflowId: string;
  stepNumber: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'AWAITING_FEEDBACK' | 'FAILED';
  progress: number;
  message?: string;
  result?: string;
}

export const setupSocket = (io: Server) => {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    // Handle workflow progress subscriptions
    socket.on('subscribe-workflow', (workflowId: string) => {
      socket.join(`workflow-${workflowId}`);
      console.log(`Client ${socket.id} subscribed to workflow ${workflowId}`);
    });

    // Handle workflow progress unsubscriptions
    socket.on('unsubscribe-workflow', (workflowId: string) => {
      socket.leave(`workflow-${workflowId}`);
      console.log(`Client ${socket.id} unsubscribed from workflow ${workflowId}`);
    });

    // Handle workflow step execution progress
    socket.on('workflow-progress', (update: WorkflowProgressUpdate) => {
      // Broadcast progress to all clients subscribed to this workflow
      io.to(`workflow-${update.workflowId}`).emit('workflow-progress', update);
    });

    // Handle workflow completion
    socket.on('workflow-completed', (data: { workflowId: string; result: any }) => {
      io.to(`workflow-${data.workflowId}`).emit('workflow-completed', data);
    });

    // Handle workflow errors
    socket.on('workflow-error', (data: { workflowId: string; error: string }) => {
      io.to(`workflow-${data.workflowId}`).emit('workflow-error', data);
    });

    // Handle messages (legacy support)
    socket.on('message', (msg: { text: string; senderId: string }) => {
      // Echo: broadcast message only the client who send the message
      socket.emit('message', {
        text: `Echo: ${msg.text}`,
        senderId: 'system',
        timestamp: new Date().toISOString(),
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });

    // Send welcome message
    socket.emit('message', {
      text: 'Welcome to Workflow Progress Server!',
      senderId: 'system',
      timestamp: new Date().toISOString(),
    });
  });
};