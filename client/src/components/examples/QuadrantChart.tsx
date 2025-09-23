import QuadrantChart, { TaskScore } from '../QuadrantChart';

export default function QuadrantChartExample() {
  // todo: remove mock functionality
  const mockTasks: TaskScore[] = [
    {
      id: "1",
      name: "Social media content creation",
      impactScore: 75,
      readinessScore: 60,
      recommendation: 'automate-now'
    },
    {
      id: "2", 
      name: "Lead qualification calls",
      impactScore: 80,
      readinessScore: 30,
      recommendation: 'start-prepping'
    },
    {
      id: "3",
      name: "Email newsletter formatting",
      impactScore: 40,
      readinessScore: 85,
      recommendation: 'quick-wins'
    },
    {
      id: "4",
      name: "Customer onboarding calls",
      impactScore: 35,
      readinessScore: 25,
      recommendation: 'revisit-later'
    }
  ];

  const handleTaskClick = (task: TaskScore) => {
    console.log('Task clicked:', task.name);
  };

  return (
    <div className="p-6 bg-background">
      <QuadrantChart 
        tasks={mockTasks}
        onTaskClick={handleTaskClick}
      />
    </div>
  );
}