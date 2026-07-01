import { NextRequest, NextResponse } from 'next/server';
import { landingPageAgent } from '@/lib/agents/landing-page-agent';
import { db } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { stepNumber } = body;

    if (!stepNumber) {
      return NextResponse.json(
        { error: 'Step number is required' },
        { status: 400 }
      );
    }

    // Check if workflow exists
    const workflow = await db.landingPageWorkflow.findUnique({
      where: { id: params.id },
      include: { steps: true },
    });

    if (!workflow) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      );
    }

    // Check if step exists and can be executed
    const step = workflow.steps.find(s => s.stepNumber === stepNumber);
    if (!step) {
      return NextResponse.json(
        { error: 'Step not found' },
        { status: 404 }
      );
    }

    if (step.status === 'COMPLETED') {
      return NextResponse.json(
        { error: 'Step already completed' },
        { status: 400 }
      );
    }

    // Execute the step
    const result = await landingPageAgent.executeStep(params.id, stepNumber);

    return NextResponse.json({
      message: 'Step executed successfully',
      stepNumber,
      result,
    });
  } catch (error) {
    console.error('Error executing workflow step:', error);
    return NextResponse.json(
      { error: 'Failed to execute step', details: error.message },
      { status: 500 }
    );
  }
}