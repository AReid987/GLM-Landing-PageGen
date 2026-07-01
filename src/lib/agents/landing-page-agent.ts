import ZAI from 'z-ai-web-dev-sdk';
import { db } from '@/lib/db';

export class LandingPageAgent {
  private zai: any;

  constructor() {
    this.zai = null;
  }

  async initialize() {
    try {
      this.zai = await ZAI.create();
      console.log('ZAI agent initialized successfully');
    } catch (error) {
      console.error('Failed to initialize ZAI agent:', error);
      throw error;
    }
  }

  async executeStep(workflowId: string, stepNumber: number) {
    if (!this.zai) {
      await this.initialize();
    }

    try {
      const workflow = await db.landingPageWorkflow.findUnique({
        where: { id: workflowId },
        include: { steps: true },
      });

      if (!workflow) {
        throw new Error('Workflow not found');
      }

      const step = workflow.steps.find(s => s.stepNumber === stepNumber);
      if (!step) {
        throw new Error('Step not found');
      }

      // Update step status to IN_PROGRESS
      await db.workflowStep.update({
        where: {
          workflowId_stepNumber: {
            workflowId,
            stepNumber,
          },
        },
        data: { status: 'IN_PROGRESS' },
      });

      // Emit progress update via WebSocket (if socket server is available)
      try {
        // Note: Socket.io integration would be handled by the server
        // This is a placeholder for real-time progress updates
        console.log(`Progress update for workflow ${workflowId}: Step ${stepNumber} started`);
      } catch (socketError) {
        // Socket server not available, continue without real-time updates
        console.log('Socket server not available for progress updates');
      }

      let result = '';

      switch (stepNumber) {
        case 1:
          result = await this.executeDeepResearch(workflow);
          break;
        case 2:
          result = await this.executeLandingPageGeneration(workflow);
          break;
        case 3:
          result = await this.executeCopyOptimization(workflow);
          break;
        case 4:
          result = await this.executeVisualStyleGuide(workflow);
          break;
        case 5:
          result = await this.executeABTestVariations(workflow);
          break;
        case 6:
          result = await this.executeStructureTemplate(workflow);
          break;
        case 7:
          result = await this.executeMockupTemplate(workflow);
          break;
        case 8:
          result = await this.executeLovableImplementation(workflow);
          break;
        default:
          throw new Error('Invalid step number');
      }

      // Update step with result
      await db.workflowStep.update({
        where: {
          workflowId_stepNumber: {
            workflowId,
            stepNumber,
          },
        },
        data: {
          status: 'COMPLETED',
          output: result,
        },
      });

      // Update workflow
      const isCompleted = stepNumber === workflow.totalSteps;
      await db.landingPageWorkflow.update({
        where: { id: workflowId },
        data: {
          currentStep: stepNumber + 1,
          status: isCompleted ? 'COMPLETED' : 'AWAITING_FEEDBACK',
        },
      });

      // Emit completion progress update
      try {
        // Note: Socket.io integration would be handled by the server
        // This is a placeholder for real-time progress updates
        console.log(`Progress update for workflow ${workflowId}: Step ${stepNumber} completed`);
      } catch (socketError) {
        console.log('Socket server not available for completion updates');
      }

      return { success: true, result };
    } catch (error) {
      console.error(`Error executing step ${stepNumber}:`, error);
      
      // Update step status to FAILED
      await db.workflowStep.update({
        where: {
          workflowId_stepNumber: {
            workflowId,
            stepNumber,
          },
        },
        data: { status: 'FAILED' },
      });

      // Update workflow status to FAILED
      await db.landingPageWorkflow.update({
        where: { id: workflowId },
        data: { status: 'FAILED' },
      });

      // Emit error update
      try {
        // Note: Socket.io integration would be handled by the server
        // This is a placeholder for real-time error updates
        console.log(`Error update for workflow ${workflowId}: ${error instanceof Error ? error.message : 'Unknown error occurred'}`);
      } catch (socketError) {
        console.log('Socket server not available for error updates');
      }

      throw error;
    }
  }

  private async executeDeepResearch(workflow: any) {
    const prompt = `
I want you to take on the role of a senior UX strategist and conversion rate optimization expert who specializes in B2B SaaS landing pages. You have 15+ years of experience creating high-converting landing pages that drive qualified leads and demo requests. You've studied the work of conversion experts like Joanna Wiebe, Oli Gardner, and Peep Laja, and have extensive experience optimizing pages for companies like Salesforce, HubSpot, Slack, and Zoom.

OBJECTIVE:
Create a comprehensive guide for building a high-converting landing page for ${workflow.productName}, a ${workflow.productDescription}. This landing page will target ${workflow.targetAudience} who need to ${workflow.painPoints}. The primary conversion goal is ${workflow.primaryGoal}.

DELIVERABLE REQUIREMENTS:
1. Executive summary of the most crucial landing page principles
2. Detailed breakdown of each key section with specific guidance
3. Copywriting frameworks and formulas for each section
4. Visual hierarchy and design principles
5. Mobile-first and responsive design best practices
6. CTA optimization techniques
7. Social proof and credibility elements
8. Conversion-focused form design
9. A/B testing recommendations
10. Landing page wireframe template with annotated sections

STRUCTURE:
1. Executive Summary
2. Core Landing Page Principles for SaaS
3. Section-by-Section Breakdown
4. Hero Section
5. Problem/Agitation Section
6. Solution/Benefits Section
7. Social Proof Section
8. Feature/Benefit Section
9. Objection Handling
10. Final CTA Section
11. Copywriting Frameworks and Formulas
12. Visual Hierarchy and Design
13. Mobile Optimization
14. Conversion Rate Optimization
15. Landing Page Wireframe Template

IMPORTANT GUIDELINES:
- Focus on conversion psychology that drives qualified B2B leads
- Provide specific examples and templates, not just general advice
- Include tactical guidance that can be implemented immediately
- Cite specific best practices from conversion experts like Joanna Wiebe, Oli Gardner, and Peep Laja
- Make recommendations specific to our industry and target audience
- Incorporate the latest best practices from 2025, not outdated tactics

Please create a comprehensive, detailed guide that covers all these elements and serves as a complete reference for building a high-converting landing page. Include specific examples and templates where relevant.
    `;

    const completion = await this.zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a senior UX strategist and conversion rate optimization expert specializing in B2B SaaS landing pages.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const research = completion.choices[0]?.message?.content || '';
    
    // Save research to workflow
    await db.landingPageWorkflow.update({
      where: { id: workflow.id },
      data: { deepResearch: research },
    });

    return research;
  }

  private async executeLandingPageGeneration(workflow: any) {
    const prompt = `
I've done extensive research on landing page best practices and created a comprehensive guide, which I'll share with you below. Using this research and the following strategy outline, please build the most effective possible landing page for ${workflow.productName}.

${workflow.deepResearch}

Strategy Context:
- Product: ${workflow.productDescription}
- Target Audience: ${workflow.targetAudience}
- Primary Goal: ${workflow.primaryGoal}
- Key Pain Points: ${workflow.painPoints}
- Primary Value Proposition: ${workflow.valueProposition}
- Key Differentiators: ${workflow.keyDifferentiators}

Please create a complete, detailed landing page structure with:
1. All section headings and subheadings
2. Complete copy for each section (not placeholder text)
3. Clear descriptions of visual elements
4. CTA text and placement
5. Implementation notes for best practices

Focus on creating compelling, concise copy that drives action. Make it skimmable, benefit-focused, and emotionally resonant.

The landing page should follow this general structure:
1. Hero Section (Above the Fold)
2. Problem/Agitation Section
3. Solution/Benefits Section
4. Social Proof & Trust Section
5. Differentiation Section
6. FAQ Section (Addressing Potential Objections)
7. Final Call-to-Action (CTA) Section
8. Footer (Minimal)

For each section, provide detailed copy and visual guidance following the best practices from the research document.
    `;

    const completion = await this.zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a expert landing page copywriter and conversion specialist.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 4000,
    });

    const structure = completion.choices[0]?.message?.content || '';
    
    // Save structure to workflow
    await db.landingPageWorkflow.update({
      where: { id: workflow.id },
      data: { landingPageStructure: structure },
    });

    return structure;
  }

  private async executeCopyOptimization(workflow: any) {
    const prompt = `
The following is a landing page structure. Can you drastically improve the copy using these copywriting principles?

- Make it more concise, punchy, and value-driven
- Use the Problem-Agitation-Solution framework
- Focus on specific benefits, not vague features
- Create urgency and emotional resonance
- Use short, powerful sentences
- Cut unnecessary words and business jargon
- Make CTAs clear, compelling, and action-oriented
- Enhance the problem/agitation sections to create more urgency
- Ensure all benefits are concrete, not abstract

${workflow.landingPageStructure}

Specifically:
1. Make headlines more compelling and benefit-driven
2. Cut unnecessary words and phrases
3. Add more emotional triggers
4. Strengthen CTAs to increase desire to click
5. Make all benefits concrete and specific, with numbers where possible
    `;

    const completion = await this.zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a master copywriter specializing in conversion optimization and persuasive writing.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 4000,
    });

    const optimizedCopy = completion.choices[0]?.message?.content || '';
    
    // Save optimized copy to workflow
    await db.landingPageWorkflow.update({
      where: { id: workflow.id },
      data: { optimizedCopy: optimizedCopy },
    });

    return optimizedCopy;
  }

  private async executeVisualStyleGuide(workflow: any) {
    const prompt = `
Please create a comprehensive visual style guide for ${workflow.brandName}'s landing pages, based on best practices for B2B SaaS conversion. The guide should include:

1. Color palette with primary, secondary, and accent colors (with specific hex codes)
2. Typography recommendations for headings, subheadings, and body text
3. Button styles and hover states
4. Whitespace and spacing principles
5. Image and icon guidance
6. Mobile optimization principles
7. Layout and grid system

The visual style should convey ${workflow.brandAttributes} while optimizing for conversion. Please provide specific guidance that could be implemented by a designer or in a no-code tool.

The style should prioritize:
- Clean, minimalist design that focuses attention on key messages
- Strong visual hierarchy that guides the user through the page
- Ample whitespace to improve readability
- Strategic use of color to highlight CTAs
- Mobile-first approach to ensure responsive design
- Consistent visual language throughout the page
    `;

    const completion = await this.zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a expert UI/UX designer specializing in conversion-focused visual design for B2B SaaS products.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const styleGuide = completion.choices[0]?.message?.content || '';
    
    // Save style guide to workflow
    await db.landingPageWorkflow.update({
      where: { id: workflow.id },
      data: { visualStyleGuide: styleGuide },
    });

    return styleGuide;
  }

  private async executeABTestVariations(workflow: any) {
    const prompt = `
For the following landing page section, please create three variations to test different approaches:

${workflow.optimizedCopy}

For each variation:
1. Use a different copywriting framework
2. Test a different emotional appeal
3. Vary the length and depth
4. Change the primary benefit focus

Variation 1: Focus on fear of missing out (FOMO) and urgency
Variation 2: Focus on specific results and social proof
Variation 3: Focus on ease of implementation and quick wins

Please explain the strategic thinking behind each variation and what specific hypothesis it tests. Include complete copy for each variation.
    `;

    const completion = await this.zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a conversion rate optimization expert specializing in A/B testing and experimentation.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 4000,
    });

    const variations = completion.choices[0]?.message?.content || '';
    
    // Save variations to workflow
    await db.landingPageWorkflow.update({
      where: { id: workflow.id },
      data: { abTestVariations: variations },
    });

    return variations;
  }

  private async executeStructureTemplate(workflow: any) {
    const prompt = `
Landing Page Structure & Content Elements: (Designed for a clean, single-column flow, prioritizing mobile readability)

1. Hero Section (Above the Fold)
- Headline: Clear, benefit-driven, addressing a core pain point. Use PAS (Problem-Agitate-Solution) opener.
- Example: "Stop Drowning in Support Tickets. Start Scaling with Trusted AI Assistance, Seamlessly in HubSpot."
- Alternative: "Deliver Instant, 24/7 B2B Support Without Burning Out Your Team. Meet [Product]."
- Sub-headline/Short Paragraph: Briefly expands on the headline, clarifying the core value proposition. Use "you".
- Example: "[Company's] [Product] uses your trusted knowledge base to provide instant, accurate answers 24/7. Reduce costs, delight customers, and free up your agents for complex issues – all within the platform you already use."
- Key Benefit Bullets (Max 3 with Icons): Highlight top outcomes.
- (Icon: Clock) Resolve ~60% of inquiries instantly, 24/7 [cite: 598 - showing outcome].
- (Icon: Shield/Checkmark) Deliver accurate, cited answers from your content.
- (Icon: Puzzle Piece/Logo) Activate seamlessly within your existing system – no code required.
- Visual: Short (~15-30s) looping GIF or video thumbnail showing product in action. Ensure optimized for fast load times.
- Primary Call-to-Action (CTA) Button: Prominent, contrasting color, clear value.
- Example: "Request Your Personalized Demo"
- Alternative: "See [Product] in Action" (Leads to Demo Request)
- Subtle Trust Signal: Small text below CTA.
- Example: "Join 1000+ B2B teams using [Product] to enhance support" or reference beta success if possible.

2. Problem/Agitation Section
- Headline: Relatable pain point for the target audience.
- Example: "Is Your Support Team Overwhelmed by Repetitive Questions?"
- Body Copy: Briefly agitate the common pains – high volume, slow response times outside business hours, inconsistent answers, rising support costs, agent burnout, disconnected tools. Speak directly to their challenges. Keep paragraphs short.

3. Solution/Benefits Section ("How [Product] Transforms Your Support")
- Intro: Introduce product as the specific solution to the pains mentioned above.
- Feature-to-Benefit Blocks (Use Icons + Short Text): Explain how it solves problems and why it's valuable.
- 24/7 Automated Support: Feature: AI answers instantly. Benefit: "Improve CSAT with immediate responses, anytime. Scale support globally without adding headcount."
- Quick Setup with Existing Content: Feature: Uses your KB/docs. Benefit: "Go live in minutes, not months. Leverage the knowledge you already have, no coding needed."
- Trusted, Cited Answers: Feature: Answers from approved content with sources. Benefit: "Build customer trust with accurate, verifiable information. Ensure brand consistency in every interaction."
- Seamless Handoff to Humans: Feature: Escalates complex issues. Benefit: "Ensure complex queries reach experts quickly with full context. Let AI handle the routine, humans the critical."
- CRM Integration & Personalization: Feature: Native CRM connection. Benefit: "Deliver personalized support based on customer history. Unify all interactions in one platform for a complete customer view."
- Analytics & Reporting: Feature: Performance insights. Benefit: "Continuously improve your support by understanding what customers ask and how [Product] performs."
- Visual: A clean screenshot of the dashboard/analytics, or embed the explainer video here if not used in the hero.

4. Social Proof & Trust Section ("Trusted by Leading B2B Teams")
- Customer Logos: Display logos of recognizable customers.
- Featured Testimonial(s):
- Quote from a relevant role (e.g., VP Customer Service, Support Manager).
- Include name, title, company, and photo if possible (human element increases trust).
- Focus on quantifiable results (e.g., "[Product] automated 55% of our tier-1 inquiries, freeing up agents by 10 hours/week.") or strong qualitative benefits.
- Credibility Badges: Include any relevant awards, ratings, or security compliance badges (e.g., SOC 2, GDPR if applicable – crucial for enterprise trust).
- Security Assurance: Short statement about data security and privacy.

5. Differentiation Section ("Why [Product]?")
- Headline: "More Than Just a Chatbot: Fully Integrated AI Support"
- Body: Briefly highlight key differentiators:
- Native Integration: Emphasize it's part of a unified platform, not a bolted-on tool.
- Ease of Use: Reiterate the no-code setup and simple management.
- Trust & Transparency: Mention the cited answers again as a unique trust factor.

6. FAQ Section (Addressing Potential Objections)
- Headline: "Have Questions? We've Got Answers."
- Format: Use an accordion/expandable list to keep it clean.
- Key Questions:
- How quickly can I set up [Product]?
- What content sources does [Product] use?
- How does [Product] ensure answers are accurate and on-brand?
- What happens if [Product] can't answer a question?
- Is my customer data secure when using [Product]?
- Does [Product] require technical expertise to manage?

7. Final Call-to-Action (CTA) Section
- Reiteration of Value: Short, compelling summary statement.
- Example: "Ready to elevate your B2B customer support with intelligent, integrated AI?"
- Primary CTA Button: Repeat the main CTA from the hero section. Make it large and tappable.
- Optional Secondary Link (Lower Friction):
- Example: "Or Watch a 2-Minute Overview Video" (ensure video reinforces demo goal). Avoid unrelated offers.

8. Footer (Minimal)
- Copyright information
- Links to Privacy Policy & Terms of Service (essential trust elements).
- Do NOT include the main website navigation menu.

Using this template, create a detailed landing page structure for ${workflow.productName} that follows this exact format. Replace [Product], [Company], and bracketed examples with the specific details for ${workflow.productName} by ${workflow.brandName}. Ensure the structure is comprehensive and ready for implementation.
    `;

    const completion = await this.zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a expert landing page structure specialist who creates detailed, implementation-ready templates.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const template = completion.choices[0]?.message?.content || '';
    
    // Save template to workflow
    await db.landingPageWorkflow.update({
      where: { id: workflow.id },
      data: { structureTemplate: template },
    });

    return template;
  }

  private async executeMockupTemplate(workflow: any) {
    const prompt = `
Using the following landing page structure and visual style guide, please create a complete landing page mockup:

${workflow.structureTemplate || workflow.landingPageStructure}

Apply this visual style guide:
${workflow.visualStyleGuide}

Please create a full, detailed mockup of the landing page that follows these guidelines exactly. For each section, include:
1. The visual layout description
2. All text content properly formatted
3. Descriptions of images, icons, or other visual elements
4. Button styles and placement
5. Spacing and hierarchy notes

The mockup should be comprehensive enough that a designer could implement it exactly as described.
    `;

    const completion = await this.zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a expert UI/UX designer who creates detailed, implementation-ready mockups.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const mockup = completion.choices[0]?.message?.content || '';
    
    // Save mockup to workflow
    await db.landingPageWorkflow.update({
      where: { id: workflow.id },
      data: { mockupTemplate: mockup },
    });

    return mockup;
  }

  private async executeLovableImplementation(workflow: any) {
    const prompt = `
I'd like you to build a landing page based on the following structure and copy. Please apply a clean, modern design style that follows these principles:
- Minimalist aesthetic with ample whitespace
- Primary color: Extract from visual style guide or use #3B82F6 (blue)
- Secondary color: Extract from visual style guide or use #64748B (slate)
- Accent color for CTAs: Extract from visual style guide or use #EF4444 (red)
- Sans-serif typography for readability
- Mobile-first responsive design
- Clear visual hierarchy to guide the user journey

Here's the landing page structure:
${workflow.structureTemplate || workflow.landingPageStructure}

Please create this exact landing page, following the structure precisely while applying professional visual styling. The landing page should be conversion-focused with clear, prominent CTAs and easy-to-scan content sections.

Include specific implementation details:
1. HTML structure with semantic tags
2. CSS classes and styling instructions
3. JavaScript interactions if needed
4. Responsive breakpoints
5. Accessibility considerations
6. Performance optimization notes

The output should be ready for direct implementation in Lovable or similar platforms.
    `;

    const completion = await this.zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a expert frontend developer who creates implementation-ready code for modern web platforms.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.6,
      max_tokens: 4000,
    });

    const implementation = completion.choices[0]?.message?.content || '';
    
    // Save implementation to workflow
    await db.landingPageWorkflow.update({
      where: { id: workflow.id },
      data: { lovableImplementation: implementation },
    });

    return implementation;
  }
}

export const landingPageAgent = new LandingPageAgent();