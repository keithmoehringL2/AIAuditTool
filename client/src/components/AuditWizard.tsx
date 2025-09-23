import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { ArrowLeft, ArrowRight, Save, BookOpen } from "lucide-react";
import Header from "./Header";
import ProgressIndicator from "./ProgressIndicator";
import TaskEntry, { Task } from "./TaskEntry";
import TaskRatingTable, { TaskRatings } from "./TaskRating";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import QuadrantChart, { TaskScore } from "./QuadrantChart";
import ResultsTable from "./ResultsTable";
import ExportModal from "./ExportModal";
import AutomationRequestModal from "./AutomationRequestModal";
import { RatingFactor } from "./RatingSlider";
import type { CreateTask } from "@shared/schema";

// Impact factors with weights and rubrics
const impactFactors: RatingFactor[] = [
  {
    id: "time",
    name: "Time (hrs/month)",
    description: "How much time does it take to complete this task each month?",
    weight: 30,
    rubric: {
      1: "<1 hr per month",
      2: "1-5 hrs per month",
      3: "6-15 hrs per month", 
      4: "16-30 hrs per month",
      5: ">30 hrs per month"
    }
  },
  {
    id: "revenue",
    name: "Revenue Influence",
    description: "What effect does this task have on driving revenue?",
    weight: 20,
    rubric: {
      1: "None",
      2: "Minimal impact",
      3: "Indirectly supports",
      4: "Strong pipeline impact",
      5: "Direct sale closure"
    }
  },
  {
    id: "output",
    name: "Output Value",
    description: "How many ways can the task output be used in your organization?",
    weight: 15,
    rubric: {
      1: "Single use",
      2: "Limited reuse",
      3: "Some reuse",
      4: "Often repurposed",
      5: "Varied, multi-channel repurposing"
    }
  },
  {
    id: "complexity",
    name: "Complexity (Steps + Tech)",
    description: "How many steps and/or technologies are involved in completing this task?",
    weight: 15,
    rubric: {
      1: "1 or 2",
      2: "3 or 4",
      3: "4 to 5",
      4: "5 to 10",
      5: "More than 10"
    }
  },
  {
    id: "skill",
    name: "Skill Suitability", 
    description: "Who needs to be involved in completing this task? Does it require senior level talent, or with the right training can anyone do it?",
    weight: 10,
    rubric: {
      1: "Senior-level only",
      2: "Mid- and senior-level",
      3: "Mid-level only",
      4: "Entry and mid-level",
      5: "Entry-level with training"
    }
  },
  {
    id: "balldrops",
    name: "Ball-Drop Risk",
    description: "How often is the task, or parts of the task, overlooked or skipped?",
    weight: 10,
    rubric: {
      1: "Every step is always done",
      2: "Occasionally steps are skipped",
      3: "About 50% of the time",
      4: "Rarely gets done",
      5: "Never done"
    }
  }
];

// Readiness factors with weights and rubrics
const readinessFactors: RatingFactor[] = [
  {
    id: "sop",
    name: "Process Maturity",
    description: "Do you have an approach or statement of process documented that describes how to complete the task?",
    weight: 40,
    rubric: {
      1: "No approach or process defined",
      2: "Basic approach exists",
      3: "Approach/framework exists but not documented",
      4: "Process documented but not consistently used",
      5: "Full SOP documented and used regularly"
    }
  },
  {
    id: "context",
    name: "Context Assets",
    description: "Context is critical with Ai. Do you have the require assets (templates, reference materials, data, exmaples, etc.) required to generate consistent, quality outputs.",
    weight: 25,
    rubric: {
      1: "None exist",
      2: "Very few exist",
      3: "Exist but out of date",
      4: "Exist but unorganized",
      5: "Exist and are logically organized"
    }
  },
  {
    id: "accessibility",
    name: "Accessibility",
    description: "Do you use and maintain a shared drive (e.g., Google Drive) and rely on technologies that offer API integrations?",
    weight: 25,
    rubric: {
      1: "Neither",
      2: "Available but rarely used",
      3: "Avaialble but used inconsistently",
      4: "Available but disorganized",
      5: "Available and logically organized"
    }
  },
  {
    id: "hitl",
    name: "Human-in-the-Loop",
    description: "Is someone available and trained to effectively manage this process with a clear understanding of what a quality output looks like?",
    weight: 10,
    rubric: {
      1: "No",
      2: "Yes but needs training",
      3: "Yes but limited bandwidth",
      4: "Yes and has experience",
      5: "Yes, they wrote and manage the SOP"
    }
  }
];

export default function AuditWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [impactRatings, setImpactRatings] = useState<TaskRatings>({});
  const [readinessRatings, setReadinessRatings] = useState<TaskRatings>({});
  const [showExportModal, setShowExportModal] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showAutomationRequestModal, setShowAutomationRequestModal] = useState(false);
  const [isRequestingAutomation, setIsRequestingAutomation] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [auditTitle, setAuditTitle] = useState<string>("");
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Check for saved audit state after login
  useEffect(() => {
    const savedAuditData = localStorage.getItem('pendingAuditSave');
    if (savedAuditData && isAuthenticated) {
      try {
        const auditState = JSON.parse(savedAuditData);
        // Check if the saved data is recent (within 1 hour)
        const isRecent = Date.now() - auditState.timestamp < 60 * 60 * 1000;
        
        if (isRecent) {
          // Restore the audit state
          setTasks(auditState.tasks);
          setImpactRatings(auditState.impactRatings);
          setReadinessRatings(auditState.readinessRatings);
          setCurrentStep(auditState.currentStep);
          
          // Clear the saved data
          localStorage.removeItem('pendingAuditSave');
          
          // Show save prompt automatically
          setTimeout(() => {
            setShowSavePrompt(true);
            toast({
              title: "Welcome back!",
              description: "Your audit has been restored. You can now save your results.",
            });
          }, 1000);
        } else {
          // Clear expired data
          localStorage.removeItem('pendingAuditSave');
        }
      } catch (error) {
        console.error('Error restoring audit state:', error);
        localStorage.removeItem('pendingAuditSave');
      }
    }
  }, [isAuthenticated, toast]);

  // Calculate scores for tasks
  const calculateScore = (taskId: string, factors: RatingFactor[], ratings: TaskRatings) => {
    const taskRatings = ratings[taskId] || {};
    let weightedSum = 0;
    let totalWeight = 0;

    factors.forEach(factor => {
      const rating = taskRatings[factor.id] || 1;
      weightedSum += rating * factor.weight;
      totalWeight += factor.weight;
    });

    return totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 20) : 0; // Scale to 0-100
  };

  const getRecommendation = (impactScore: number, readinessScore: number) => {
    if (impactScore >= 50 && readinessScore >= 50) return 'automate-now';
    if (impactScore >= 50 && readinessScore < 50) return 'start-prepping';
    if (impactScore < 50 && readinessScore >= 50) return 'quick-wins';
    return 'revisit-later';
  };

  const taskScores: TaskScore[] = tasks.map(task => {
    const impactScore = calculateScore(task.id, impactFactors, impactRatings);
    const readinessScore = calculateScore(task.id, readinessFactors, readinessRatings);
    
    return {
      id: task.id,
      name: task.name,
      category: task.category,
      impactScore,
      readinessScore,
      recommendation: getRecommendation(impactScore, readinessScore) as any
    };
  });

  // Get unique categories from tasks
  const taskCategories = [
    { value: "all", label: "All Categories" },
    { value: "marketing", label: "Marketing" },
    { value: "sales", label: "Sales" },
    { value: "operations", label: "Operations" },
    { value: "customer-service", label: "Customer Service" },
    { value: "other", label: "Other" },
    { value: "no-category", label: "No Category" }
  ];

  // Filter task scores based on selected category
  const filteredTaskScores = selectedCategory === "all" 
    ? taskScores 
    : taskScores.filter(task => {
        if (selectedCategory === "no-category") {
          return task.category === "";
        }
        return task.category === selectedCategory;
      });

  const canProceed = () => {
    switch (currentStep) {
      case 1: return tasks.length > 0;
      case 2: return true; // All ratings default to 1, so always can proceed
      case 3: return true; // All ratings default to 1, so always can proceed
      case 4: return true;
      default: return false;
    }
  };

  const nextStep = () => {
    if (currentStep < 4 && canProceed()) {
      setCurrentStep(currentStep + 1);
      console.log('Advanced to step:', currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      console.log('Went back to step:', currentStep - 1);
    }
  };

  const handleImpactRatingChange = (taskId: string, factorId: string, value: number) => {
    setImpactRatings(prev => ({
      ...prev,
      [taskId]: {
        ...prev[taskId],
        [factorId]: value
      }
    }));
  };

  // Initialize default ratings for new tasks
  const initializeTaskRatings = (taskId: string) => {
    // Initialize impact ratings with default value of 1
    setImpactRatings(prev => ({
      ...prev,
      [taskId]: impactFactors.reduce((acc, factor) => ({ ...acc, [factor.id]: 1 }), prev[taskId] || {})
    }));
    // Initialize readiness ratings with default value of 1
    setReadinessRatings(prev => ({
      ...prev,
      [taskId]: readinessFactors.reduce((acc, factor) => ({ ...acc, [factor.id]: 1 }), prev[taskId] || {})
    }));
  };

  const handleReadinessRatingChange = (taskId: string, factorId: string, value: number) => {
    setReadinessRatings(prev => ({
      ...prev,
      [taskId]: {
        ...prev[taskId],
        [factorId]: value
      }
    }));
  };

  // Export PDF mutation
  const exportPdfMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await apiRequest('POST', '/api/export-pdf', {
        email,
        tasks: tasks.map(task => ({ id: task.id, name: task.name })),
        impactRatings,
        readinessRatings,
      });
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "PDF Export Requested",
        description: `Your audit report will be sent to ${data.email}`,
      });
      setShowExportModal(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Export Failed",
        description: "Failed to process PDF export request. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Automation request mutation
  const automationRequestMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await apiRequest('POST', '/api/request-automation-help', {
        email,
        tasks: tasks.map(task => ({ id: task.id, name: task.name })),
        impactRatings,
        readinessRatings,
      });
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Request Sent Successfully",
        description: data.message,
      });
      setShowAutomationRequestModal(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Request Failed",
        description: error.message || "There was an issue sending your report. Please email keith@l2-digital.com directly for questions or help building your automations.",
        variant: "destructive",
      });
    },
  });

  const handleExportPDF = async (email: string) => {
    setIsExporting(true);
    console.log('Exporting PDF to:', email);
    
    try {
      await exportPdfMutation.mutateAsync(email);
      console.log('PDF export completed successfully');
    } catch (error) {
      console.error('PDF export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleAutomationRequest = async (email: string) => {
    setIsRequestingAutomation(true);
    console.log('Requesting automation help for:', email);
    
    try {
      await automationRequestMutation.mutateAsync(email);
      console.log('Automation request completed successfully');
    } catch (error) {
      console.error('Automation request failed:', error);
    } finally {
      setIsRequestingAutomation(false);
    }
  };
  
  // Save audit mutation
  const saveAuditMutation = useMutation({
    mutationFn: async (data: { title: string; tasks: CreateTask[] }) => {
      return await apiRequest('POST', '/api/audit-results', data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Your audit has been saved successfully!",
      });
      setShowSavePrompt(false);
      setAuditTitle("");
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to save audit. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  const handleSaveAudit = () => {
    if (!isAuthenticated) {
      // Save audit state to localStorage before redirecting
      const auditState = {
        tasks,
        taskScores,
        impactRatings,
        readinessRatings,
        currentStep,
        timestamp: Date.now()
      };
      localStorage.setItem('pendingAuditSave', JSON.stringify(auditState));
      
      toast({
        title: "Create Account to Save",
        description: "Sign up or log in to save your audit results and access them later.",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1500);
      return;
    }
    
    setShowSavePrompt(true);
  };
  
  const confirmSaveAudit = () => {
    if (!auditTitle.trim()) {
      toast({
        title: "Title Required",
        description: "Please enter a title for your audit.",
        variant: "destructive",
      });
      return;
    }
    
    // Convert task scores to CreateTask format  
    const tasksToSave: CreateTask[] = taskScores.map(taskScore => {
      const task = tasks.find(t => t.id === taskScore.id);
      const impactRating = impactRatings[taskScore.id] || {};
      const readinessRating = readinessRatings[taskScore.id] || {};
      
      return {
        name: taskScore.name,
        description: task?.description || "",
        category: taskScore.category,
        timeInvestment: impactRating.time || 1,
        revenueInfluence: impactRating.revenue || 1,
        outputValue: impactRating.output || 1,
        complexity: readinessRating.sop || 1,
        skillRequirement: readinessRating.context || 1,
        ballDropRisk: readinessRating.accessibility || 1,
        impactScore: taskScore.impactScore.toString(),
        readinessScore: taskScore.readinessScore.toString(),
        priorityIndex: ((taskScore.impactScore * taskScore.readinessScore) / 100).toString(),
        recommendation: taskScore.recommendation
      };
    });
    
    saveAuditMutation.mutate({
      title: auditTitle.trim(),
      tasks: tasksToSave,
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="w-[95%] md:max-w-4xl mx-auto">
              <TaskEntry
                tasks={tasks}
                onTasksChange={(newTasks) => {
                  setTasks(newTasks);
                  // Initialize ratings for any new tasks
                  newTasks.forEach(task => {
                    if (!impactRatings[task.id] || !readinessRatings[task.id]) {
                      initializeTaskRatings(task.id);
                    }
                  });
                }}
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="w-[95%] md:max-w-6xl mx-auto">
              <TaskRatingTable
                tasks={tasks}
                factors={impactFactors}
                ratings={impactRatings}
                onRatingChange={handleImpactRatingChange}
                title="Rate Impact Factors"
                description="For each task, score the following factors on a 1–5 scale. Hover over column headers for detailed rating guidance."
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="w-[95%] md:max-w-6xl mx-auto">
              <TaskRatingTable
                tasks={tasks}
                factors={readinessFactors}
                ratings={readinessRatings}
                onRatingChange={handleReadinessRatingChange}
                title="Rate Readiness Factors"
                description="Now score how ready each task is for automation. These factors assess your organization's preparedness."
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">AI-Powered Automation Opportunities</h2>
              <p className="text-muted-foreground">
                Your tasks have been analyzed and prioritized for automation potential.
              </p>
            </div>
            <div className="w-[95%] md:max-w-7xl mx-auto space-y-6">
              {/* Category Filter & Download Button Row */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                {/* Category Filter - Left */}
                <div className="w-64">
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger data-testid="category-filter">
                      <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                      {taskCategories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {/* Action Buttons - Right */}
                <div className="flex gap-3">
                  <Button
                    onClick={() => setShowExportModal(true)}
                    data-testid="button-export"
                    className="min-h-11"
                    style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}
                  >
                    Download PDF
                  </Button>
                  <Button
                    onClick={() => setShowAutomationRequestModal(true)}
                    data-testid="button-automation-request"
                    className="min-h-11"
                    variant="outline"
                  >
                    Build Automations
                  </Button>
                </div>
              </div>
              
              <div className="space-y-6">
                
                <QuadrantChart
                  tasks={filteredTaskScores}
                  onTaskClick={(task) => console.log('Quadrant task clicked:', task.name)}
                />
                <ResultsTable
                  tasks={filteredTaskScores}
                  onTaskClick={(task) => console.log('Table task clicked:', task.name)}
                />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        currentStep={currentStep}
        onExportPDF={() => setShowExportModal(true)}
      />

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="max-w-sm md:max-w-4xl lg:max-w-6xl mx-auto">
          <ProgressIndicator currentStep={currentStep} className="mb-6 md:mb-8" />
          
          {renderStepContent()}

          {/* Navigation */}
          <div className="flex flex-col gap-4 mt-8 md:mt-12 max-w-4xl mx-auto">
            {/* Step Counter - Centered on mobile */}
            <div className="text-sm text-muted-foreground text-center sm:hidden">
              Step {currentStep} of 4
            </div>

            {/* Navigation Buttons */}
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                data-testid="button-previous"
                className="min-h-11 w-full sm:w-auto"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>

              {/* Step Counter - Between buttons on desktop */}
              <div className="text-sm text-muted-foreground text-center hidden sm:block">
                Step {currentStep} of 4
              </div>

              {currentStep < 4 && (
                <Button
                  onClick={nextStep}
                  disabled={!canProceed()}
                  data-testid="button-next"
                  className="min-h-11 w-full sm:w-auto"
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>

      <ExportModal
        isOpen={showExportModal}
        onOpenChange={setShowExportModal}
        onExport={handleExportPDF}
        isLoading={isExporting}
      />

      <AutomationRequestModal
        isOpen={showAutomationRequestModal}
        onOpenChange={setShowAutomationRequestModal}
        onRequest={handleAutomationRequest}
        isLoading={isRequestingAutomation}
      />

      {/* Save Audit Modal */}
      {showSavePrompt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-background rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Save Your Audit</h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="audit-title">Audit Title</Label>
                <Input
                  id="audit-title"
                  placeholder="Enter a title for your audit..."
                  value={auditTitle}
                  onChange={(e) => setAuditTitle(e.target.value)}
                  data-testid="input-audit-title"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowSavePrompt(false);
                    setAuditTitle("");
                  }}
                  data-testid="button-cancel-save"
                >
                  Cancel
                </Button>
                <Button
                  onClick={confirmSaveAudit}
                  disabled={saveAuditMutation.isPending}
                  data-testid="button-confirm-save"
                >
                  {saveAuditMutation.isPending ? "Saving..." : "Save Audit"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}