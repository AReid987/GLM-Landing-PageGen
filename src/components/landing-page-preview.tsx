'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Download, 
  Eye, 
  FileText, 
  Palette, 
  BarChart3, 
  Code,
  Share,
  Copy,
  ExternalLink,
  Check
} from 'lucide-react';

interface LandingPagePreviewProps {
  workflow: {
    id: string;
    title: string;
    productName?: string;
    brandName?: string;
    optimizedCopy?: string;
    visualStyleGuide?: string;
    abTestVariations?: string;
    landingPageStructure?: string;
    structureTemplate?: string;
    mockupTemplate?: string;
    lovableImplementation?: string;
  };
}

export default function LandingPagePreview({ workflow }: LandingPagePreviewProps) {
  const [activeTab, setActiveTab] = useState('preview');
  const [copied, setCopied] = useState(false);

  const parseLandingPageContent = (content: string) => {
    try {
      // Simple parsing to extract sections from the content
      const sections = content.split(/\n(?=\d+\.|\*\*|##)/).filter(section => section.trim());
      return sections.map((section, index) => ({
        id: `section-${index}`,
        title: section.split('\n')[0].replace(/^\d+\.\s*/, '').replace(/\*\*/g, '').replace(/##\s*/, ''),
        content: section,
      }));
    } catch (error) {
      return [];
    }
  };

  const parseVisualStyleGuide = (guide: string) => {
    try {
      const lines = guide.split('\n');
      const colors = lines.filter(line => line.toLowerCase().includes('color') || line.includes('#'));
      const typography = lines.filter(line => line.toLowerCase().includes('font') || line.toLowerCase().includes('typography'));
      const spacing = lines.filter(line => line.toLowerCase().includes('space') || line.toLowerCase().includes('padding') || line.toLowerCase().includes('margin'));
      
      return {
        colors: colors.slice(0, 5),
        typography: typography.slice(0, 5),
        spacing: spacing.slice(0, 3),
      };
    } catch (error) {
      return { colors: [], typography: [], spacing: [] };
    }
  };

  const exportToHTML = () => {
    if (!workflow.optimizedCopy) return;

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${workflow.productName || 'Landing Page'} | ${workflow.brandName || 'Company'}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 0;
            color: #333;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
        }
        .hero {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 100px 0;
            text-align: center;
        }
        .hero h1 {
            font-size: 3rem;
            margin-bottom: 1rem;
        }
        .hero p {
            font-size: 1.25rem;
            margin-bottom: 2rem;
        }
        .cta-button {
            background: #ff6b6b;
            color: white;
            padding: 15px 30px;
            border: none;
            border-radius: 5px;
            font-size: 1.1rem;
            cursor: pointer;
            text-decoration: none;
            display: inline-block;
        }
        .section {
            padding: 80px 0;
        }
        .section h2 {
            font-size: 2.5rem;
            text-align: center;
            margin-bottom: 3rem;
        }
        .features {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
        }
        .feature {
            padding: 2rem;
            border: 1px solid #e0e0e0;
            border-radius: 10px;
            text-align: center;
        }
        .feature h3 {
            color: #667eea;
            margin-bottom: 1rem;
        }
        .footer {
            background: #f8f9fa;
            padding: 40px 0;
            text-align: center;
        }
    </style>
</head>
<body>
    <section class="hero">
        <div class="container">
            <h1>${workflow.productName || 'Amazing Product'}</h1>
            <p>Transform your business with our innovative solution</p>
            <a href="#" class="cta-button">Get Started Today</a>
        </div>
    </section>

    <section class="section">
        <div class="container">
            <h2>Why Choose Us?</h2>
            <div class="features">
                <div class="feature">
                    <h3>Innovation</h3>
                    <p>Cutting-edge technology that drives results</p>
                </div>
                <div class="feature">
                    <h3>Reliability</h3>
                    <p>Trusted by thousands of businesses worldwide</p>
                </div>
                <div class="feature">
                    <h3>Support</h3>
                    <p>24/7 customer support to help you succeed</p>
                </div>
            </div>
        </div>
    </section>

    <footer class="footer">
        <div class="container">
            <p>&copy; 2025 ${workflow.brandName || 'Company'}. All rights reserved.</p>
        </div>
    </footer>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workflow.productName || 'landing-page'}-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportToMarkdown = () => {
    if (!workflow.optimizedCopy) return;

    const markdownContent = `# ${workflow.productName || 'Landing Page'}

## Overview
${workflow.optimizedCopy}

---

*Generated by Landing Page Workflow System*
*Date: ${new Date().toLocaleDateString()}*
`;

    const blob = new Blob([markdownContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workflow.productName || 'landing-page'}-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = () => {
    if (!workflow.optimizedCopy) return;
    
    navigator.clipboard.writeText(workflow.optimizedCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const sections = workflow.landingPageStructure ? parseLandingPageContent(workflow.landingPageStructure) : [];
  const styleGuide = workflow.visualStyleGuide ? parseVisualStyleGuide(workflow.visualStyleGuide) : { colors: [], typography: [], spacing: [] };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Landing Page Preview
              </CardTitle>
              <CardDescription>
                Preview and export your generated landing page content
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{workflow.brandName || 'Brand'}</Badge>
              <Badge variant="secondary">{workflow.productName || 'Product'}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            <Button onClick={exportToHTML} className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export HTML
            </Button>
            <Button onClick={exportToMarkdown} variant="outline" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Export Markdown
            </Button>
            <Button onClick={copyToClipboard} variant="outline" className="flex items-center gap-2">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Content'}
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Share className="w-4 h-4" />
              Share
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="structure">Structure</TabsTrigger>
          <TabsTrigger value="mockup">Mockup</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
        </TabsList>

        <TabsContent value="preview" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Live Preview</CardTitle>
              <CardDescription>
                How your landing page will look to visitors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-100 p-4 border-b">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-600 ml-2">
                      {workflow.productName || 'Landing Page'} Preview
                    </span>
                  </div>
                </div>
                <div className="bg-white p-8 min-h-96">
                  <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                      {workflow.productName || 'Amazing Product'}
                    </h1>
                    <p className="text-xl text-gray-600 mb-6">
                      Transform your business with our innovative solution
                    </p>
                    <button className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                      Get Started Today
                    </button>
                  </div>
                  
                  <div className="grid md:grid-cols-3 gap-8 mb-12">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <BarChart3 className="w-8 h-8 text-blue-600" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Data-Driven</h3>
                      <p className="text-gray-600">Make informed decisions with real-time analytics</p>
                    </div>
                    <div className="text-center">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Palette className="w-8 h-8 text-green-600" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Beautiful Design</h3>
                      <p className="text-gray-600">Stunning visuals that capture attention</p>
                    </div>
                    <div className="text-center">
                      <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Code className="w-8 h-8 text-purple-600" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Easy Integration</h3>
                      <p className="text-gray-600">Seamless setup with your existing tools</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Generated Content</CardTitle>
              <CardDescription>
                The complete landing page copy and structure
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96 w-full border rounded-md p-4">
                <div className="prose prose-sm max-w-none">
                  {workflow.optimizedCopy ? (
                    <pre className="whitespace-pre-wrap text-sm">
                      {workflow.optimizedCopy}
                    </pre>
                  ) : (
                    <p className="text-gray-500">No content generated yet. Run the workflow to generate landing page content.</p>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="structure" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Structure Template</CardTitle>
              <CardDescription>
                Detailed landing page structure template for implementation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96 w-full border rounded-md p-4">
                <div className="prose prose-sm max-w-none">
                  {workflow.structureTemplate ? (
                    <pre className="whitespace-pre-wrap text-sm">
                      {workflow.structureTemplate}
                    </pre>
                  ) : (
                    <p className="text-gray-500">No structure template generated yet. Run step 6 to generate the detailed structure template.</p>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mockup" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Mockup Template</CardTitle>
              <CardDescription>
                Complete visual mockup with design specifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96 w-full border rounded-md p-4">
                <div className="prose prose-sm max-w-none">
                  {workflow.mockupTemplate ? (
                    <pre className="whitespace-pre-wrap text-sm">
                      {workflow.mockupTemplate}
                    </pre>
                  ) : (
                    <p className="text-gray-500">No mockup template generated yet. Run step 7 to generate the complete mockup.</p>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="code" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Lovable Implementation</CardTitle>
              <CardDescription>
                Ready-to-implement code for Lovable platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Button 
                    onClick={() => {
                      if (workflow.lovableImplementation) {
                        const blob = new Blob([workflow.lovableImplementation], { type: 'text/html' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${workflow.productName || 'landing-page'}-lovable-${Date.now()}.html`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                      }
                    }}
                    className="flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export Code
                  </Button>
                  <Button 
                    onClick={() => {
                      if (workflow.lovableImplementation) {
                        navigator.clipboard.writeText(workflow.lovableImplementation).then(() => {
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        });
                      }
                    }}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied!' : 'Copy Code'}
                  </Button>
                </div>
                <ScrollArea className="h-96 w-full border rounded-md p-4">
                  <div className="prose prose-sm max-w-none">
                    {workflow.lovableImplementation ? (
                      <pre className="whitespace-pre-wrap text-sm">
                        {workflow.lovableImplementation}
                      </pre>
                    ) : (
                      <p className="text-gray-500">No implementation code generated yet. Run step 8 to generate the Lovable implementation.</p>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}