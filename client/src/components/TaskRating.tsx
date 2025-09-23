import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info, CheckCircle2 } from "lucide-react";
import RatingSlider, { RatingFactor } from "./RatingSlider";
import { Task } from "./TaskEntry";

export interface TaskRatings {
  [taskId: string]: { [factorId: string]: number };
}

interface TaskRatingTableProps {
  tasks: Task[];
  factors: RatingFactor[];
  ratings: TaskRatings;
  onRatingChange: (taskId: string, factorId: string, value: number) => void;
  title: string;
  description: string;
  className?: string;
}

const getCategoryColor = (category: string) => {
  switch (category) {
    case "marketing": return "bg-chart-1 text-white";
    case "sales": return "bg-chart-2 text-white";
    case "operations": return "bg-chart-3 text-white";
    case "customer-service": return "bg-chart-4 text-white";
    default: return "bg-muted text-muted-foreground";
  }
};

interface FactorHeaderProps {
  factor: RatingFactor;
}

function FactorHeader({ factor }: FactorHeaderProps) {
  // Remove parentheses content from factor name
  const cleanName = factor.name.replace(/\s*\([^)]*\)/, '');
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger className="text-left">
          <div className="flex items-center space-x-1">
            <span className="font-medium text-xs">{cleanName}</span>
            <Info className="w-3 h-3 text-muted-foreground" />
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <div className="space-y-2">
            <p className="font-medium">{factor.name}</p>
            <p className="text-xs">{factor.description}</p>
            <div className="space-y-1">
              <p className="text-xs font-medium">Rating Scale:</p>
              {Object.entries(factor.rubric).map(([rating, description]) => (
                <div key={rating} className="text-xs">
                  <span className="font-medium">{rating}:</span> {description}
                </div>
              ))}
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

interface CompactRatingCellProps {
  taskId: string;
  factor: RatingFactor;
  value: number;
  onChange: (value: number) => void;
}

function CompactRatingCell({ taskId, factor, value, onChange }: CompactRatingCellProps) {
  return (
    <div className="w-full px-2">
      <Select 
        value={value.toString()} 
        onValueChange={(val) => onChange(parseInt(val))}
      >
        <SelectTrigger 
          className="h-8 text-xs" 
          data-testid={`rating-${taskId}-${factor.id}`}
        >
          <span className="font-medium">{value}</span>
        </SelectTrigger>
        <SelectContent>
          {[1, 2, 3, 4, 5].map((rating) => (
            <SelectItem key={rating} value={rating.toString()}>
              <div className="flex items-center space-x-2">
                <span className="font-medium text-sm">{rating}</span>
                <span className="text-xs text-muted-foreground">–</span>
                <span className="text-xs">{factor.rubric[rating]}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function TaskRatingTable({ 
  tasks,
  factors, 
  ratings, 
  onRatingChange,
  title,
  description,
  className = "" 
}: TaskRatingTableProps) {
  // Calculate completion status for each task (always complete with default ratings)
  const getTaskCompletion = (taskId: string) => {
    const taskRatings = ratings[taskId] || {};
    const completedRatings = factors.filter(factor => (taskRatings[factor.id] || 1) >= 1).length;
    return {
      completed: completedRatings,
      total: factors.length,
      isComplete: completedRatings === factors.length
    };
  };

  return (
    <Card className={className} data-testid="task-rating-table">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent>
        {/* Mobile Card Layout */}
        <div className="block md:hidden space-y-4">
          {tasks.map((task) => {
            const completion = getTaskCompletion(task.id);
            return (
              <div key={task.id} className="border rounded-md p-4 space-y-4" data-testid={`task-rating-card-${task.id}`}>
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{task.name}</h4>
                      {task.description && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {task.description}
                        </p>
                      )}
                    </div>
                    {task.category && (
                      <Badge className={`text-xs ml-2 ${getCategoryColor(task.category)}`}>
                        {task.category}
                      </Badge>
                    )}
                  </div>
                </div>
                
                <div className="space-y-3">
                  {factors.map((factor) => {
                    const cleanName = factor.name.replace(/\s*\([^)]*\)/, '');
                    return (
                      <div key={factor.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger className="text-left">
                                <div className="flex items-center space-x-1">
                                  <span className="font-medium text-xs">{cleanName}</span>
                                  <Info className="w-3 h-3 text-muted-foreground" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-xs">
                                <div className="space-y-2">
                                  <p className="font-medium">{factor.name}</p>
                                  <p className="text-xs">{factor.description}</p>
                                  <div className="space-y-1">
                                    <p className="text-xs font-medium">Rating Scale:</p>
                                    {Object.entries(factor.rubric).map(([rating, description]) => (
                                      <div key={rating} className="text-xs">
                                        <span className="font-medium">{rating}:</span> {description}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          
                          <span className="text-xs text-muted-foreground">
                            {factor.weight}% weight
                          </span>
                        </div>
                        
                        <Select 
                          value={(ratings[task.id]?.[factor.id] || 1).toString()} 
                          onValueChange={(val) => onRatingChange(task.id, factor.id, parseInt(val))}
                        >
                          <SelectTrigger 
                            className="min-h-11" 
                            data-testid={`rating-${task.id}-${factor.id}`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className="font-medium">{ratings[task.id]?.[factor.id] || 1}</span>
                              <span className="text-xs text-muted-foreground">
                                {factor.rubric[ratings[task.id]?.[factor.id] || 1]}
                              </span>
                            </div>
                          </SelectTrigger>
                          <SelectContent>
                            {[1, 2, 3, 4, 5].map((rating) => (
                              <SelectItem key={rating} value={rating.toString()}>
                                <div className="flex items-center space-x-2 w-full">
                                  <span className="font-medium">{rating}</span>
                                  <span className="text-xs text-muted-foreground">–</span>
                                  <span className="text-xs flex-1">{factor.rubric[rating]}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table Layout */}
        <div className="hidden md:block overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[250px] sticky left-0 bg-background">Task</TableHead>
                {factors.map((factor) => (
                  <TableHead key={factor.id} className="text-center min-w-[120px]">
                    <FactorHeader factor={factor} />
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => {
                const completion = getTaskCompletion(task.id);
                return (
                  <TableRow key={task.id} data-testid={`task-rating-row-${task.id}`}>
                    <TableCell className="sticky left-0 bg-background">
                      <div className="space-y-1">
                        <span className="font-medium text-sm">{task.name}</span>
                        {task.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    {factors.map((factor) => (
                      <TableCell key={factor.id} className="text-center">
                        <CompactRatingCell
                          taskId={task.id}
                          factor={factor}
                          value={ratings[task.id]?.[factor.id] || 1}
                          onChange={(value) => onRatingChange(task.id, factor.id, value)}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        
        {/* Instructions */}
        <div className="mt-4 p-3 bg-muted/50 rounded-md">
          <p className="text-xs text-muted-foreground">
<strong>Instructions:</strong> Use the dropdowns to rate each task on a 1-5 scale for each factor. 
            Hover over column headers for detailed rating guidance. All ratings default to 1.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// Legacy component for backward compatibility with individual task cards
interface TaskRatingProps {
  task: Task;
  factors: RatingFactor[];
  ratings: { [factorId: string]: number };
  onRatingChange: (factorId: string, value: number) => void;
  className?: string;
}

function TaskRatingSingle({ 
  task, 
  factors, 
  ratings, 
  onRatingChange, 
  className = "" 
}: TaskRatingProps) {
  // Convert to table format for single task
  const tasks = [task];
  const tableRatings = { [task.id]: ratings };
  
  const handleRatingChange = (taskId: string, factorId: string, value: number) => {
    onRatingChange(factorId, value);
  };

  return (
    <TaskRatingTable
      tasks={tasks}
      factors={factors}
      ratings={tableRatings}
      onRatingChange={handleRatingChange}
      title={`Rate: ${task.name}`}
      description="Score this task on each factor using the 1-5 scale."
      className={className}
    />
  );
}

// Main export
export default TaskRatingTable;

// Named exports
export { TaskRatingTable, TaskRatingSingle };