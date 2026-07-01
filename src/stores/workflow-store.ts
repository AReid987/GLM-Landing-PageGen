import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WorkflowStep {
  id: string;
  stepNumber: number;
  name: string;
  description: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'AWAITING_FEEDBACK' | 'FAILED';
  input?: string;
  output?: string;
  createdAt: string;
  updatedAt: string;
}

interface UserFeedback {
  id: string;
  stepNumber: number;
  feedback: string;
  approved: boolean;
  createdAt: string;
}

interface Workflow {
  id: string;
  title: string;
  description?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'AWAITING_FEEDBACK' | 'COMPLETED' | 'FAILED';
  currentStep: number;
  totalSteps: number;
  productName?: string;
  productDescription?: string;
  targetAudience?: string;
  primaryGoal?: string;
  painPoints?: string;
  valueProposition?: string;
  keyDifferentiators?: string;
  brandName?: string;
  brandAttributes?: string;
  deepResearch?: string;
  landingPageStructure?: string;
  optimizedCopy?: string;
  visualStyleGuide?: string;
  abTestVariations?: string;
  structureTemplate?: string;
  mockupTemplate?: string;
  lovableImplementation?: string;
  createdAt: string;
  updatedAt: string;
  steps: WorkflowStep[];
  userFeedback: UserFeedback[];
}

interface WorkflowState {
  workflows: Workflow[];
  selectedWorkflow: Workflow | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setWorkflows: (workflows: Workflow[]) => void;
  addWorkflow: (workflow: Workflow) => void;
  updateWorkflow: (id: string, updates: Partial<Workflow>) => void;
  deleteWorkflow: (id: string) => void;
  setSelectedWorkflow: (workflow: Workflow | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // Workflow actions
  createWorkflow: (data: any) => Promise<void>;
  fetchWorkflows: () => Promise<void>;
  executeStep: (workflowId: string, stepNumber: number) => Promise<void>;
  submitFeedback: (workflowId: string, stepNumber: number, feedback: string, approved: boolean) => Promise<void>;
}

export const useWorkflowStore = create<WorkflowState>()(
  persist(
    (set, get) => ({
      workflows: [],
      selectedWorkflow: null,
      isLoading: false,
      error: null,

      setWorkflows: (workflows) => set({ workflows }),
      addWorkflow: (workflow) => set((state) => ({ 
        workflows: [workflow, ...state.workflows] 
      })),
      updateWorkflow: (id, updates) => set((state) => ({
        workflows: state.workflows.map(w => 
          w.id === id ? { ...w, ...updates } : w
        ),
        selectedWorkflow: state.selectedWorkflow?.id === id 
          ? { ...state.selectedWorkflow, ...updates }
          : state.selectedWorkflow
      })),
      deleteWorkflow: (id) => set((state) => ({
        workflows: state.workflows.filter(w => w.id !== id),
        selectedWorkflow: state.selectedWorkflow?.id === id ? null : state.selectedWorkflow
      })),
      setSelectedWorkflow: (workflow) => set({ selectedWorkflow: workflow }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      clearError: () => set({ error: null }),

      createWorkflow: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch('/api/workflows', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to create workflow');
          }

          const workflow = await response.json();
          get().addWorkflow(workflow);
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Unknown error' });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      fetchWorkflows: async () => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch('/api/workflows');
          if (!response.ok) {
            throw new Error('Failed to fetch workflows');
          }

          const data = await response.json();
          set({ workflows: data.workflows || [] });
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Unknown error' });
        } finally {
          set({ isLoading: false });
        }
      },

      executeStep: async (workflowId, stepNumber) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/workflows/${workflowId}/execute`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ stepNumber }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to execute step');
          }

          const result = await response.json();
          
          // Update the workflow in state
          await get().fetchWorkflows();
          
          // If this workflow is selected, update it
          const selected = get().selectedWorkflow;
          if (selected?.id === workflowId) {
            const updatedResponse = await fetch(`/api/workflows/${workflowId}`);
            const updatedWorkflow = await updatedResponse.json();
            set({ selectedWorkflow: updatedWorkflow });
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Unknown error' });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      submitFeedback: async (workflowId, stepNumber, feedback, approved) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`/api/workflows/${workflowId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'feedback',
              stepNumber,
              feedback,
              approved,
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to submit feedback');
          }

          // Update the workflow in state
          await get().fetchWorkflows();
          
          // If this workflow is selected, update it
          const selected = get().selectedWorkflow;
          if (selected?.id === workflowId) {
            const updatedResponse = await fetch(`/api/workflows/${workflowId}`);
            const updatedWorkflow = await updatedResponse.json();
            set({ selectedWorkflow: updatedWorkflow });
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Unknown error' });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'workflow-storage',
      partialize: (state) => ({ 
        workflows: state.workflows,
        selectedWorkflow: state.selectedWorkflow,
      }),
    }
  )
);