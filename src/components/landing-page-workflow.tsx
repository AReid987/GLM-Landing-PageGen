'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ChatBubble, ChatBubbleAvatar, ChatBubbleMessage } from '@/components/ui/chat-bubble';
import { ChatInput } from '@/components/ui/chat-input';
import { ChatMessageList } from '@/components/ui/chat-message-list';
import { 
  Play, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  FileText, 
  Eye,
  Plus,
  RefreshCw,
  Send,
  Bot,
  User,
  Sparkles,
  ArrowRight,
  Lightbulb
} from 'lucide-react';
import LandingPagePreview from '@/components/landing-page-preview';

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: string;
  stepNumber?: number;
}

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

export default function LandingPageWorkflow() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    productName: '',
    productDescription: '',
    targetAudience: '',
    primaryGoal: '',
    painPoints: '',
    valueProposition: '',
    keyDifferentiators: '',
    brandName: '',
    brandAttributes: '',
  });

  useEffect(() => {
    fetchWorkflows();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addChatMessage = (message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    };
    setChatMessages(prev => [...prev, newMessage]);
  };

  const simulateTyping = (content: string, stepNumber?: number) => {
    setIsTyping(true);
    setTimeout(() => {
      addChatMessage({
        type: 'assistant',
        content,
        stepNumber
      });
      setIsTyping(false);
    }, 1000);
  };

  const handleSendMessage = () => {
    if (!currentMessage.trim()) return;
    
    const userMessage = currentMessage.trim();
    addChatMessage({
      type: 'user',
      content: userMessage
    });
    
    setCurrentMessage('');
    
    // Simulate AI response
    setTimeout(() => {
      if (onboardingStep === 0) {
        simulateTyping("Great! I'd love to help you create an amazing landing page. Let's start by understanding your project. What's the name of your product or service?");
        setOnboardingStep(1);
      } else if (onboardingStep === 1) {
        setFormData(prev => ({ ...prev, productName: userMessage }));
        simulateTyping("Excellent! Now, could you tell me a bit about what your product does? What problem does it solve?");
        setOnboardingStep(2);
      } else if (onboardingStep === 2) {
        setFormData(prev => ({ ...prev, productDescription: userMessage }));
        simulateTyping("Perfect! Who is your target audience? Who are you trying to reach with this landing page?");
        setOnboardingStep(3);
      } else if (onboardingStep === 3) {
        setFormData(prev => ({ ...prev, targetAudience: userMessage }));
        simulateTyping("Great! What's the primary goal of your landing page? What action do you want visitors to take?");
        setOnboardingStep(4);
      } else if (onboardingStep === 4) {
        setFormData(prev => ({ ...prev, primaryGoal: userMessage }));
        simulateTyping("Awesome! One last question - what's your brand name? This will help me create a cohesive experience.");
        setOnboardingStep(5);
      } else if (onboardingStep === 5) {
        setFormData(prev => ({ 
          ...prev, 
          brandName: userMessage,
          title: `${userMessage} Landing Page`,
          description: `AI-powered landing page for ${formData.productName}`
        }));
        simulateTyping("Perfect! I have all the information I need to get started. Let me create your workflow and begin the magic!");
        setTimeout(() => {
          createWorkflow();
          setShowOnboarding(false);
        }, 2000);
      }
    }, 500);
  };

  const startConversationalOnboarding = () => {
    setChatMessages([]);
    setOnboardingStep(0);
    setShowOnboarding(true);
    setShowCreateForm(false);
    
    setTimeout(() => {
      simulateTyping("Hello! I'm your AI landing page assistant. I'm here to help you create a high-converting landing page through our collaborative 8-step process. Let's start by getting to know your project. What would you like to create?");
    }, 500);
  };

  const fetchWorkflows = async () => {
    try {
      const response = await fetch('/api/workflows');
      const data = await response.json();
      setWorkflows(data.workflows || []);
    } catch (error) {
      console.error('Error fetching workflows:', error);
    }
  };

  const createWorkflow = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowCreateForm(false);
        setFormData({
          title: '',
          description: '',
          productName: '',
          productDescription: '',
          targetAudience: '',
          primaryGoal: '',
          painPoints: '',
          valueProposition: '',
          keyDifferentiators: '',
          brandName: '',
          brandAttributes: '',
        });
        fetchWorkflows();
      }
    } catch (error) {
      console.error('Error creating workflow:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const executeStep = async (workflowId: string, stepNumber: number) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/workflows/${workflowId}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stepNumber }),
      });

      if (response.ok) {
        fetchWorkflows();
        if (selectedWorkflow?.id === workflowId) {
          const updatedResponse = await fetch(`/api/workflows/${workflowId}`);
          const updatedWorkflow = await updatedResponse.json();
          setSelectedWorkflow(updatedWorkflow);
        }
      }
    } catch (error) {
      console.error('Error executing step:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-500';
      case 'IN_PROGRESS': return 'bg-blue-500';
      case 'AWAITING_FEEDBACK': return 'bg-yellow-500';
      case 'FAILED': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircle className="w-4 h-4" />;
      case 'IN_PROGRESS': return <RefreshCw className="w-4 h-4 animate-spin" />;
      case 'AWAITING_FEEDBACK': return <Clock className="w-4 h-4" />;
      case 'FAILED': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getStepContent = (stepNumber: number) => {
    if (!selectedWorkflow) return null;

    switch (stepNumber) {
      case 1:
        return selectedWorkflow.deepResearch;
      case 2:
        return selectedWorkflow.landingPageStructure;
      case 3:
        return selectedWorkflow.optimizedCopy;
      case 4:
        return selectedWorkflow.visualStyleGuide;
      case 5:
        return selectedWorkflow.abTestVariations;
      case 6:
        return selectedWorkflow.structureTemplate;
      case 7:
        return selectedWorkflow.mockupTemplate;
      case 8:
        return selectedWorkflow.lovableImplementation;
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-primary" />
            Landing Page Workflow
          </h1>
          <p className="text-muted-foreground mt-2">
            AI-powered landing page creation with human-in-the-loop collaboration
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={startConversationalOnboarding}
            className="flex items-center gap-2"
            variant="default"
          >
            <Bot className="w-4 h-4" />
            Start Conversation
          </Button>
          <Button 
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center gap-2"
            variant="outline"
          >
            <Plus className="w-4 h-4" />
            Manual Setup
          </Button>
        </div>
      </div>

      {/* Conversational Onboarding */}
      {showOnboarding && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              AI Assistant Onboarding
            </CardTitle>
            <CardDescription>
              Let's have a conversation about your landing page project
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Onboarding Progress</span>
                <span>{Math.min(onboardingStep * 20, 100)}% Complete</span>
              </div>
              <Progress 
                value={Math.min(onboardingStep * 20, 100)} 
                className="h-2"
              />
              
              <div className="h-96 border rounded-lg">
                <ChatMessageList>
                  {chatMessages.map((message) => (
                    <ChatBubble key={message.id}>
                      <ChatBubbleAvatar>
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className={message.type === 'assistant' ? 'bg-primary text-primary-foreground' : 'bg-muted'}>
                            {message.type === 'assistant' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                          </AvatarFallback>
                        </Avatar>
                      </ChatBubbleAvatar>
                      <ChatBubbleMessage variant={message.type === 'assistant' ? 'received' : 'sent'}>
                        {message.content}
                      </ChatBubbleMessage>
                    </ChatBubble>
                  ))}
                  {isTyping && (
                    <ChatBubble>
                      <ChatBubbleAvatar>
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            <Bot className="w-4 h-4" />
                          </AvatarFallback>
                        </Avatar>
                      </ChatBubbleAvatar>
                      <ChatBubbleMessage variant="received">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </ChatBubbleMessage>
                    </ChatBubble>
                  )}
                  <div ref={chatEndRef} />
                </ChatMessageList>
              </div>
              
              <ChatInput
                value={currentMessage}
                onValueChange={setCurrentMessage}
                onSend={handleSendMessage}
                placeholder="Type your response..."
                disabled={isTyping}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {showCreateForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Create New Workflow</CardTitle>
            <CardDescription>
              Configure your landing page project to start the AI-powered workflow
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Project Title</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="My Landing Page Project"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief project description"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Product Name</label>
                <Input
                  value={formData.productName}
                  onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                  placeholder="Product Name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Brand Name</label>
                <Input
                  value={formData.brandName}
                  onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                  placeholder="Brand Name"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Product Description</label>
                <Textarea
                  value={formData.productDescription}
                  onChange={(e) => setFormData({ ...formData, productDescription: e.target.value })}
                  placeholder="Describe your product in detail"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Target Audience</label>
                <Input
                  value={formData.targetAudience}
                  onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                  placeholder="e.g., B2B SaaS companies"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Primary Goal</label>
                <Input
                  value={formData.primaryGoal}
                  onChange={(e) => setFormData({ ...formData, primaryGoal: e.target.value })}
                  placeholder="e.g., Generate demo requests"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Pain Points</label>
                <Textarea
                  value={formData.painPoints}
                  onChange={(e) => setFormData({ ...formData, painPoints: e.target.value })}
                  placeholder="What problems does your product solve?"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Value Proposition</label>
                <Textarea
                  value={formData.valueProposition}
                  onChange={(e) => setFormData({ ...formData, valueProposition: e.target.value })}
                  placeholder="What makes your product valuable?"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Key Differentiators</label>
                <Textarea
                  value={formData.keyDifferentiators}
                  onChange={(e) => setFormData({ ...formData, keyDifferentiators: e.target.value })}
                  placeholder="What makes you different from competitors?"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Brand Attributes</label>
                <Textarea
                  value={formData.brandAttributes}
                  onChange={(e) => setFormData({ ...formData, brandAttributes: e.target.value })}
                  placeholder="e.g., Professional, innovative, trustworthy"
                  rows={3}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
              <Button onClick={createWorkflow} disabled={isLoading}>
                {isLoading ? 'Creating...' : 'Create Workflow'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Your Projects
              </CardTitle>
              <CardDescription>
                Landing page workflows in progress
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {workflows.length === 0 ? (
                    <div className="text-center py-8">
                      <Lightbulb className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium mb-2">No projects yet</h3>
                      <p className="text-muted-foreground text-sm mb-4">
                        Start a conversation to create your first landing page project
                      </p>
                      <Button onClick={startConversationalOnboarding} size="sm">
                        <Bot className="w-4 h-4 mr-2" />
                        Start with AI Assistant
                      </Button>
                    </div>
                  ) : (
                    workflows.map((workflow) => (
                      <div
                        key={workflow.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                          selectedWorkflow?.id === workflow.id
                            ? 'border-primary bg-primary/5 shadow-sm'
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedWorkflow(workflow)}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h3 className="font-medium text-sm flex items-center gap-1">
                              {workflow.title}
                              {workflow.status === 'IN_PROGRESS' && (
                                <RefreshCw className="w-3 h-3 animate-spin text-blue-500" />
                              )}
                            </h3>
                            <p className="text-xs text-muted-foreground mt-1">
                              {workflow.productName}
                            </p>
                          </div>
                          <Badge 
                            variant={workflow.status === 'COMPLETED' ? 'default' : 'secondary'} 
                            className="text-xs"
                          >
                            {workflow.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 mt-3">
                          <Progress 
                            value={(workflow.currentStep - 1) / workflow.totalSteps * 100} 
                            className="flex-1 h-2"
                          />
                          <span className="text-xs text-muted-foreground">
                            {workflow.currentStep}/{workflow.totalSteps}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          {selectedWorkflow ? (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      {selectedWorkflow.title}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {selectedWorkflow.description}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={selectedWorkflow.status === 'COMPLETED' ? 'default' : 'secondary'}
                      className="flex items-center gap-1"
                    >
                      {selectedWorkflow.status === 'IN_PROGRESS' && (
                        <RefreshCw className="w-3 h-3 animate-spin" />
                      )}
                      {selectedWorkflow.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex justify-between text-sm text-muted-foreground mb-2">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-4 h-4" />
                      Workflow Progress
                    </span>
                    <span>{selectedWorkflow.currentStep}/{selectedWorkflow.totalSteps} steps</span>
                  </div>
                  <Progress 
                    value={(selectedWorkflow.currentStep - 1) / selectedWorkflow.totalSteps * 100} 
                    className="h-2"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="steps" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="steps" className="flex items-center gap-1">
                      <Play className="w-4 h-4" />
                      Steps
                    </TabsTrigger>
                    <TabsTrigger value="results" className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      Results
                    </TabsTrigger>
                    <TabsTrigger value="preview" className="flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      Preview
                    </TabsTrigger>
                    <TabsTrigger value="chat" className="flex items-center gap-1">
                      <Bot className="w-4 h-4" />
                      Chat
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="steps" className="mt-6">
                    <div className="space-y-4">
                      {selectedWorkflow.steps.map((step) => (
                        <Card key={step.id} className="border-l-4 border-l-primary/20 hover:shadow-md transition-shadow">
                          <CardContent className="pt-4">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-full ${getStatusColor(step.status)}`}>
                                  {getStatusIcon(step.status)}
                                </div>
                                <div>
                                  <h3 className="font-medium flex items-center gap-2">
                                    Step {step.stepNumber}: {step.name}
                                    {step.status === 'AWAITING_FEEDBACK' && (
                                      <Badge variant="outline" className="text-xs bg-yellow-50 text-yellow-700 border-yellow-200">
                                        Needs Your Input
                                      </Badge>
                                    )}
                                  </h3>
                                  <p className="text-sm text-muted-foreground">
                                    {step.description}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">
                                  {step.status.replace('_', ' ')}
                                </Badge>
                                {step.status === 'PENDING' && (
                                  <Button
                                    size="sm"
                                    onClick={() => executeStep(selectedWorkflow.id, step.stepNumber)}
                                    disabled={isLoading}
                                    className="flex items-center gap-1"
                                  >
                                    <Play className="w-3 h-3" />
                                    Start
                                  </Button>
                                )}
                                {step.status === 'COMPLETED' && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      const resultsTab = document.querySelector('[value="results"]') as HTMLElement;
                                      if (resultsTab) resultsTab.click();
                                    }}
                                    className="flex items-center gap-1"
                                  >
                                    <Eye className="w-3 h-3" />
                                    View
                                  </Button>
                                )}
                                {step.status === 'AWAITING_FEEDBACK' && (
                                  <Button
                                    size="sm"
                                    variant="default"
                                    onClick={() => {
                                      const chatTab = document.querySelector('[value="chat"]') as HTMLElement;
                                      if (chatTab) chatTab.click();
                                    }}
                                    className="flex items-center gap-1"
                                  >
                                    <Send className="w-3 h-3" />
                                    Respond
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="results" className="mt-6">
                    <div className="space-y-6">
                      {selectedWorkflow.steps.map((step) => {
                        const content = getStepContent(step.stepNumber);
                        if (!content) return null;

                        return (
                          <Card key={step.id}>
                            <CardHeader>
                              <CardTitle className="flex items-center gap-2">
                                <FileText className="w-5 h-5" />
                                Step {step.stepNumber}: {step.name}
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <ScrollArea className="h-96 w-full border rounded-md p-4">
                                <div className="prose prose-sm max-w-none">
                                  <pre className="whitespace-pre-wrap text-sm">
                                    {content}
                                  </pre>
                                </div>
                              </ScrollArea>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="chat" className="mt-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium flex items-center gap-2">
                          <Bot className="w-5 h-5" />
                          Workflow Assistant
                        </h3>
                        <Badge variant="outline" className="text-xs">
                          AI-powered collaboration
                        </Badge>
                      </div>
                      
                      <div className="border rounded-lg h-96">
                        <ChatMessageList>
                          {chatMessages.length === 0 && (
                            <div className="text-center py-8">
                              <Bot className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                              <h4 className="text-lg font-medium mb-2">Start a conversation</h4>
                              <p className="text-muted-foreground text-sm">
                                Ask questions about your landing page or provide feedback on any step
                              </p>
                            </div>
                          )}
                          
                          {chatMessages.map((message) => (
                            <ChatBubble key={message.id}>
                              <ChatBubbleAvatar>
                                <Avatar className="w-8 h-8">
                                  <AvatarFallback className={message.type === 'assistant' ? 'bg-primary text-primary-foreground' : 'bg-muted'}>
                                    {message.type === 'assistant' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                                  </AvatarFallback>
                                </Avatar>
                              </ChatBubbleAvatar>
                              <ChatBubbleMessage variant={message.type === 'assistant' ? 'received' : 'sent'}>
                                {message.stepNumber && (
                                  <div className="text-xs text-muted-foreground mb-1">
                                    Regarding Step {message.stepNumber}
                                  </div>
                                )}
                                {message.content}
                              </ChatBubbleMessage>
                            </ChatBubble>
                          ))}
                          
                          {isTyping && (
                            <ChatBubble>
                              <ChatBubbleAvatar>
                                <Avatar className="w-8 h-8">
                                  <AvatarFallback className="bg-primary text-primary-foreground">
                                    <Bot className="w-4 h-4" />
                                  </AvatarFallback>
                                </Avatar>
                              </ChatBubbleAvatar>
                              <ChatBubbleMessage variant="received">
                                <div className="flex items-center gap-1">
                                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                </div>
                              </ChatBubbleMessage>
                            </ChatBubble>
                          )}
                          
                          <div ref={chatEndRef} />
                        </ChatMessageList>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => {
                              setCurrentMessage("Can you explain the current step in more detail?");
                              setTimeout(handleSendMessage, 100);
                            }}
                          >
                            Explain current step
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => {
                              setCurrentMessage("What should I focus on next?");
                              setTimeout(handleSendMessage, 100);
                            }}
                          >
                            What's next?
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => {
                              setCurrentMessage("Can you suggest improvements to the landing page?");
                              setTimeout(handleSendMessage, 100);
                            }}
                          >
                            Suggestions
                          </Button>
                        </div>
                        
                        <ChatInput
                          value={currentMessage}
                          onValueChange={setCurrentMessage}
                          onSend={handleSendMessage}
                          placeholder="Ask about your landing page or provide feedback..."
                          disabled={isTyping}
                        />
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="preview" className="mt-6">
                    <LandingPagePreview workflow={selectedWorkflow} />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-96">
                <div className="text-center">
                  <div className="relative mb-6">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-blue-500/20 rounded-full blur-xl"></div>
                    <div className="relative bg-background rounded-full p-6">
                      <Bot className="w-16 h-16 mx-auto text-primary" />
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Ready to create something amazing?</h3>
                  <p className="text-muted-foreground mb-6 max-w-sm">
                    Start a conversation with our AI assistant and let's build your perfect landing page together
                  </p>
                  <div className="flex gap-3 justify-center">
                    <Button onClick={startConversationalOnboarding} size="lg" className="flex items-center gap-2">
                      <Bot className="w-4 h-4" />
                      Start Conversation
                    </Button>
                    <Button onClick={() => setShowCreateForm(true)} variant="outline" size="lg">
                      Manual Setup
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}