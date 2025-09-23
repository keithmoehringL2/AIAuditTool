import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { TaskScore } from "./QuadrantChart";

interface ResultsTableProps {
  tasks: TaskScore[];
  onTaskClick?: (task: TaskScore) => void;
  className?: string;
}

type SortField = 'name' | 'category' | 'impactScore' | 'readinessScore' | 'priorityIndex';
type SortDirection = 'asc' | 'desc';

const recommendationConfig = {
  'automate-now': { label: 'Automate Now', color: 'bg-quadrant-automate-now text-white' },
  'start-prepping': { label: 'Start Prepping', color: 'bg-quadrant-start-prepping text-white' },
  'quick-wins': { label: 'Quick Wins', color: 'bg-quadrant-quick-wins text-white' },
  'revisit-later': { label: 'Revisit Later', color: 'bg-quadrant-revisit-later text-white' }
};

const getCategoryLabel = (category: string) => {
  switch (category) {
    case "marketing": return "Marketing";
    case "sales": return "Sales";
    case "operations": return "Operations";
    case "customer-service": return "Customer Service";
    case "other": return "Other";
    case "": return "No Category";
    default: return category || "No Category";
  }
};

export default function ResultsTable({ tasks, onTaskClick, className = "" }: ResultsTableProps) {
  const [sortField, setSortField] = useState<SortField>('priorityIndex');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const tasksWithPriority = tasks.map(task => ({
    ...task,
    priorityIndex: (task.impactScore + task.readinessScore) / 2
  }));

  const sortedTasks = [...tasksWithPriority].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    return sortDirection === 'asc' 
      ? (aValue as number) - (bValue as number)
      : (bValue as number) - (aValue as number);
  });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
    console.log(`Sorting by ${field} ${sortDirection === 'asc' ? 'desc' : 'asc'}`);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4" />;
    return sortDirection === 'asc' 
      ? <ArrowUp className="w-4 h-4" /> 
      : <ArrowDown className="w-4 h-4" />;
  };

  const handleRowClick = (task: TaskScore & { priorityIndex: number }) => {
    console.log('Table row clicked:', task.name);
    onTaskClick?.(task);
  };

  return (
    <Card className={className} data-testid="results-table">
      <CardHeader>
        <CardTitle>Task Priority Rankings</CardTitle>
        <p className="text-sm text-muted-foreground">
          All tasks sorted by priority score. Click column headers to sort.
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-3">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => handleSort('name')}
                    className="font-medium"
                    data-testid="sort-name"
                  >
                    Task Name
                    <SortIcon field="name" />
                  </Button>
                </th>
                <th className="text-center p-3">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => handleSort('impactScore')}
                    className="font-medium"
                    data-testid="sort-impact"
                  >
                    Impact Score
                    <SortIcon field="impactScore" />
                  </Button>
                </th>
                <th className="text-center p-3">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => handleSort('readinessScore')}
                    className="font-medium"
                    data-testid="sort-readiness"
                  >
                    Readiness Score
                    <SortIcon field="readinessScore" />
                  </Button>
                </th>
                <th className="text-center p-3">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => handleSort('priorityIndex')}
                    className="font-medium"
                    data-testid="sort-priority"
                  >
                    Priority Index
                    <SortIcon field="priorityIndex" />
                  </Button>
                </th>
                <th className="text-center p-3">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => handleSort('category')}
                    className="font-medium"
                    data-testid="sort-category"
                  >
                    Category
                    <SortIcon field="category" />
                  </Button>
                </th>
                <th className="text-center p-3">
                  <span className="font-medium">Recommendation</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedTasks.map((task, index) => (
                <tr 
                  key={task.id}
                  className="border-b border-border hover-elevate cursor-pointer"
                  onClick={() => handleRowClick(task)}
                  data-testid={`table-row-${task.id}`}
                >
                  <td className="p-3">
                    <div>
                      <p className="font-medium text-sm">{task.name}</p>
                      <p className="text-xs text-muted-foreground">Rank #{index + 1}</p>
                    </div>
                  </td>
                  <td className="p-3 text-center">
                    <span className="font-mono text-sm">{task.impactScore}</span>
                  </td>
                  <td className="p-3 text-center">
                    <span className="font-mono text-sm">{task.readinessScore}</span>
                  </td>
                  <td className="p-3 text-center">
                    <span className="font-mono text-sm font-bold">{task.priorityIndex.toFixed(1)}</span>
                  </td>
                  <td className="p-3 text-center">
                    <span className="text-sm">
                      {task.category ? getCategoryLabel(task.category) : "No Category"}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <Badge className={recommendationConfig[task.recommendation].color}>
                      {recommendationConfig[task.recommendation].label}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}