import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Target, BarChart3, Users, Clock, TrendingUp } from "lucide-react";

export default function Landing() {
  const features = [
    {
      icon: Target,
      title: "Task Evaluation",
      description: "Comprehensive 4-step wizard to assess your automation opportunities"
    },
    {
      icon: BarChart3,
      title: "Priority Scoring",
      description: "Data-driven scoring based on impact, readiness, and complexity factors"
    },
    {
      icon: TrendingUp,
      title: "Quadrant Analysis",
      description: "Visual recommendations: Automate Now, Quick Wins, Start Prepping, or Revisit Later"
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Save and share audit results with your marketing and sales teams"
    },
    {
      icon: Clock,
      title: "Time Investment",
      description: "Identify high-impact tasks that consume significant time resources"
    },
    {
      icon: CheckCircle,
      title: "Export Results",
      description: "Generate PDF reports and prioritized action plans for implementation"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Target className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold">AI-Automation Audit Tool</h1>
            </div>
            <Button data-testid="button-login" onClick={() => window.location.href = "/api/login"}>
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            Identify Your Best
            <span className="text-primary block">Automation Opportunities</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            A self-service tool for marketing and sales teams to evaluate, score, and prioritize 
            tasks for AI automation. Make data-driven decisions about where to focus your automation efforts.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="text-lg px-8 py-3"
              data-testid="button-get-started"
              onClick={() => window.location.href = "/api/login"}
            >
              Get Started
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="text-lg px-8 py-3"
              data-testid="button-learn-more"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-muted/50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold mb-4">How It Works</h3>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our 4-step wizard guides you through a comprehensive evaluation process to identify 
              your highest-impact automation opportunities.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="hover-elevate">
                <CardHeader>
                  <feature.icon className="h-12 w-12 text-primary mb-4" />
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold mb-4">Simple 4-Step Process</h3>
            <p className="text-lg text-muted-foreground">
              Complete your automation audit in minutes with our guided workflow.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: "1",
                title: "Task Entry",
                description: "List the tasks you want to evaluate for automation potential"
              },
              {
                step: "2", 
                title: "Impact Rating",
                description: "Rate time investment, revenue influence, and output value"
              },
              {
                step: "3",
                title: "Readiness Rating", 
                description: "Assess complexity, skill requirements, and implementation risks"
              },
              {
                step: "4",
                title: "View Results",
                description: "Get prioritized recommendations with visual quadrant analysis"
              }
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h4 className="text-lg font-semibold mb-2">{item.title}</h4>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary text-primary-foreground">
        <div className="container mx-auto text-center max-w-2xl">
          <h3 className="text-3xl font-bold mb-4">Ready to Start Your Audit?</h3>
          <p className="text-lg mb-8 opacity-90">
            Join teams already using our tool to make smarter automation decisions. 
            Sign in to save your results and track your progress.
          </p>
          <Button 
            size="lg"
            variant="secondary"
            className="text-lg px-8 py-3"
            data-testid="button-cta-signup"
            onClick={() => window.location.href = "/api/login"}
          >
            Sign In to Get Started
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Target className="h-6 w-6 text-primary" />
            <span className="font-semibold">AI-Automation Audit Tool</span>
          </div>
          <p className="text-muted-foreground">
            Helping teams identify and prioritize automation opportunities.
          </p>
        </div>
      </footer>
    </div>
  );
}