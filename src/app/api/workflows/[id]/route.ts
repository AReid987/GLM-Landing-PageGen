import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';

const updateWorkflowSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'AWAITING_FEEDBACK', 'COMPLETED', 'FAILED']).optional(),
  currentStep: z.number().optional(),
});

const feedbackSchema = z.object({
  stepNumber: z.number().min(1),
  feedback: z.string().min(1),
  approved: z.boolean().default(false),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const workflow = await db.landingPageWorkflow.findUnique({
      where: { id: params.id },
      include: {
        steps: {
          orderBy: { stepNumber: 'asc' },
        },
        userFeedback: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!workflow) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(workflow);
  } catch (error) {
    console.error('Error fetching workflow:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const validatedData = updateWorkflowSchema.parse(body);

    const workflow = await db.landingPageWorkflow.update({
      where: { id: params.id },
      data: validatedData,
      include: {
        steps: {
          orderBy: { stepNumber: 'asc' },
        },
        userFeedback: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return NextResponse.json(workflow);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error updating workflow:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'feedback') {
      const validatedData = feedbackSchema.parse(body);
      
      const feedback = await db.userFeedback.create({
        data: {
          workflowId: params.id,
          stepNumber: validatedData.stepNumber,
          feedback: validatedData.feedback,
          approved: validatedData.approved,
        },
      });

      return NextResponse.json(feedback);
    }

    if (action === 'execute') {
      const { stepNumber } = body;
      
      if (!stepNumber) {
        return NextResponse.json(
          { error: 'Step number is required' },
          { status: 400 }
        );
      }

      // Update step status to IN_PROGRESS
      await db.workflowStep.update({
        where: {
          workflowId_stepNumber: {
            workflowId: params.id,
            stepNumber,
          },
        },
        data: { status: 'IN_PROGRESS' },
      });

      // Update workflow status
      await db.landingPageWorkflow.update({
        where: { id: params.id },
        data: { status: 'IN_PROGRESS' },
      });

      // Execute the step (this will be handled by the agent system)
      // For now, we'll return a success response
      return NextResponse.json({ 
        message: 'Step execution started',
        stepNumber 
      });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error processing workflow action:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.landingPageWorkflow.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: 'Workflow deleted successfully' });
  } catch (error) {
    console.error('Error deleting workflow:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}