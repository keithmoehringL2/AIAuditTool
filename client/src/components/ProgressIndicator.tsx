import { CheckCircle, Circle } from "lucide-react";

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps?: number;
  className?: string;
}

const stepLabels = [
  "Enter Tasks",
  "Rate Impact", 
  "Rate Readiness",
  "View Results"
];

export default function ProgressIndicator({ 
  currentStep, 
  totalSteps = 4, 
  className = "" 
}: ProgressIndicatorProps) {
  const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;

  return (
    <div className={`w-full ${className}`} data-testid="progress-indicator">
      {/* Progress Bar */}
      <div className="relative mb-12 md:mb-24">
        <div className="h-2 bg-muted rounded-full">
          <div 
            className="h-2 bg-primary rounded-full transition-all duration-300 ease-in-out"
            style={{ width: `${progressPercentage}%` }}
            data-testid="progress-bar"
          />
        </div>
        
        {/* Step Markers */}
        <div className="absolute top-0 left-0 w-full flex justify-between">
          {Array.from({ length: totalSteps }, (_, index) => {
            const stepNumber = index + 1;
            const isCompleted = stepNumber < currentStep;
            const isCurrent = stepNumber === currentStep;
            
            return (
              <div
                key={stepNumber}
                className="flex flex-col items-center"
                style={{ marginLeft: index === 0 ? '-12px' : '0', marginRight: index === totalSteps - 1 ? '-12px' : '0' }}
                data-testid={`step-marker-${stepNumber}`}
              >
                <div className={`w-6 h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center text-xs md:text-sm font-medium border-2 bg-background ${
                  isCompleted 
                    ? "border-quadrant-automate-now text-quadrant-automate-now" 
                    : isCurrent 
                    ? "border-primary text-primary" 
                    : "border-muted-foreground text-muted-foreground"
                }`}>
                  {isCompleted ? (
                    <CheckCircle className="w-3 h-3 md:w-4 md:h-4 fill-current" />
                  ) : (
                    stepNumber
                  )}
                </div>
                {/* Hide labels on mobile, show on md+ screens */}
                <span className={`mt-1 md:mt-2 text-xs font-medium hidden md:block ${
                  isCurrent ? "text-foreground" : "text-muted-foreground"
                }`}>
                  {stepLabels[index]}
                </span>
                {/* Show abbreviated labels on mobile for current step only */}
                <span className={`mt-1 text-xs font-medium md:hidden ${
                  isCurrent ? "text-foreground" : "text-transparent"
                }`}>
                  {isCurrent ? stepLabels[index].split(' ')[0] : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}