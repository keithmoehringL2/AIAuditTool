import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell, ReferenceLine, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface TaskScore {
  id: string;
  name: string;
  category: string;
  impactScore: number;
  readinessScore: number;
  recommendation: 'automate-now' | 'start-prepping' | 'quick-wins' | 'revisit-later';
}

interface QuadrantChartProps {
  tasks: TaskScore[];
  onTaskClick?: (task: TaskScore) => void;
  className?: string;
}

const quadrantConfig = {
  'automate-now': { color: 'hsl(var(--automate-now))', label: 'Automate Now' },
  'start-prepping': { color: 'hsl(var(--start-prepping))', label: 'Start Prepping' },
  'quick-wins': { color: 'hsl(var(--quick-wins))', label: 'Quick Wins' },
  'revisit-later': { color: 'hsl(var(--revisit-later))', label: 'Revisit Later' }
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

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: any[] }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as TaskScore & { x: number; y: number; index: number };
    return (
      <div className="bg-background border border-border rounded-md shadow-lg p-3 max-w-xs">
        <p className="font-medium text-sm">{data.name}</p>
        <p className="text-xs text-muted-foreground mt-1">
          Category: {getCategoryLabel(data.category)}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Impact: {data.impactScore} | Readiness: {data.readinessScore}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {quadrantConfig[data.recommendation].label}
        </p>
      </div>
    );
  }
  return null;
};

const CustomDot = ({ cx, cy, payload, onClick }: { cx?: number; cy?: number; payload?: TaskScore & { x: number; y: number; index: number }; onClick?: (task: TaskScore) => void }) => {
  if (!payload || cx === undefined || cy === undefined) return null;
  
  return (
    <circle
      cx={cx}
      cy={cy}
      r={8}
      fill={quadrantConfig[payload.recommendation].color}
      stroke="white"
      strokeWidth={2}
      className="cursor-pointer hover:r-10 transition-all"
      onClick={() => onClick?.(payload)}
      data-testid={`chart-dot-${payload.id}`}
    />
  );
};

export default function QuadrantChart({ tasks, onTaskClick, className = "" }: QuadrantChartProps) {
  const chartData = tasks.map((task, index) => ({
    ...task,
    x: task.impactScore,
    y: task.readinessScore,
    index: index + 1
  }));

  const handleTaskClick = (task: TaskScore) => {
    console.log('Task clicked:', task.name);
    onTaskClick?.(task);
  };

  return (
    <Card className={className} data-testid="quadrant-chart">
      <CardHeader>
        <CardTitle>AI-Automation Priority Quadrant</CardTitle>
        <p className="text-sm text-muted-foreground">
          Tasks plotted by Impact (x-axis) vs Readiness (y-axis) scores
        </p>
      </CardHeader>
      <CardContent>
        <div className="h-64 md:h-80 lg:h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart
              data={chartData}
              margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              
              {/* Quadrant Background Zones */}
              <defs>
                <pattern id="automate-now" patternUnits="userSpaceOnUse" width="100%" height="100%">
                  <rect width="100%" height="100%" fill="hsl(var(--automate-now))" fillOpacity="0.1" />
                </pattern>
                <pattern id="start-prepping" patternUnits="userSpaceOnUse" width="100%" height="100%">
                  <rect width="100%" height="100%" fill="hsl(var(--start-prepping))" fillOpacity="0.1" />
                </pattern>
                <pattern id="quick-wins" patternUnits="userSpaceOnUse" width="100%" height="100%">
                  <rect width="100%" height="100%" fill="hsl(var(--quick-wins))" fillOpacity="0.1" />
                </pattern>
                <pattern id="revisit-later" patternUnits="userSpaceOnUse" width="100%" height="100%">
                  <rect width="100%" height="100%" fill="hsl(var(--revisit-later))" fillOpacity="0.1" />
                </pattern>
              </defs>

              <XAxis 
                type="number" 
                dataKey="x" 
                domain={[0, 100]} 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis 
                type="number" 
                dataKey="y" 
                domain={[0, 100]}
                axisLine={false} 
                tickLine={false}
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
              />
              
              {/* Quadrant Dividers */}
              <ReferenceLine x={50} stroke="hsl(var(--border))" strokeWidth={2} />
              <ReferenceLine y={50} stroke="hsl(var(--border))" strokeWidth={2} />
              
              <Tooltip content={<CustomTooltip />} />
              
              <Scatter 
                dataKey="y" 
                shape={<CustomDot onClick={handleTaskClick} />}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {Object.entries(quadrantConfig).map(([key, config]) => {
            const taskCount = tasks.filter(t => t.recommendation === key).length;
            return (
              <div key={key} className="flex items-center space-x-2" data-testid={`legend-${key}`}>
                <div 
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: config.color }}
                />
                <div>
                  <p className="text-sm font-medium">{config.label}</p>
                  <p className="text-xs text-muted-foreground">{taskCount} tasks</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}