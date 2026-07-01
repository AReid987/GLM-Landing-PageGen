import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';

const createWorkflowSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  productName: z.string().min(1, 'Product name is required'),
  productDescription: z.string().min(1, 'Product description is required'),
  targetAudience: z.string().min(1, 'Target audience is required'),
  primaryGoal: z.string().min(1, 'Primary goal is required'),
  painPoints: z.string().min(1, 'Pain points are required'),
  valueProposition: z.string().min(1, 'Value proposition is required'),
  keyDifferentiators: z.string().min(1, 'Key differentiators are required'),
  brandName: z.string().min(1, 'Brand name is required'),
  brandAttributes: z.string().min(1, 'Brand attributes are required'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createWorkflowSchema.parse(body);

    // Create the workflow
    const workflow = await db.landingPageWorkflow.create({
      data: {
        title: validatedData.title,
        description: validatedData.description,
        productName: validatedData.productName,
        productDescription: validatedData.productDescription,
        targetAudience: validatedData.targetAudience,
        primaryGoal: validatedData.primaryGoal,
        painPoints: validatedData.painPoints,
        valueProposition: validatedData.valueProposition,
        keyDifferentiators: validatedData.keyDifferentiators,
        brandName: validatedData.brandName,
        brandAttributes: validatedData.brandAttributes,
        status: 'PENDING',
        currentStep: 1,
        totalSteps: 8,
      },
    });

    // Create initial workflow steps
    const steps = [
      { stepNumber: 1, name: 'Deep Research', description: 'Comprehensive landing page best practices research' },
      { stepNumber: 2, name: 'Landing Page Generation', description: 'Generate structured landing page copy' },
      { stepNumber: 3, name: 'Copy Optimization', description: 'Refine and optimize landing page copy' },
      { stepNumber: 4, name: 'Visual Style Guide', description: 'Create comprehensive visual style guide' },
      { stepNumber: 5, name: 'A/B Test Variations', description: 'Generate test variations for optimization' },
      { stepNumber: 6, name: 'Structure Template', description: 'Create detailed landing page structure template' },
      { stepNumber: 7, name: 'Mockup Template', description: 'Generate complete landing page mockup' },
      { stepNumber: 8, name: 'Lovable Implementation', description: 'Create implementation-ready landing page' },
    ];

    await db.workflowStep.createMany({
      data: steps.map(step => ({
        workflowId: workflow.id,
        stepNumber: step.stepNumber,
        name: step.name,
        description: step.description,
        status: 'PENDING',
      })),
    });

    return NextResponse.json(workflow, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating workflow:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const workflows = await db.landingPageWorkflow.findMany({
      include: {
        steps: {
          orderBy: { stepNumber: 'asc' },
        },
        userFeedback: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });

    const total = await db.landingPageWorkflow.count();

    return NextResponse.json({
      workflows,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching workflows:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}