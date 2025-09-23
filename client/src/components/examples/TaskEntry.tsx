import { useState } from 'react';
import TaskEntry, { Task } from '../TaskEntry';

export default function TaskEntryExample() {
  // todo: remove mock functionality
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "1",
      name: "Social media content creation",
      description: "Create daily posts for LinkedIn, Twitter, and Instagram",
      category: "marketing"
    },
    {
      id: "2", 
      name: "Lead qualification calls",
      description: "Initial calls to qualify incoming leads",
      category: "sales"
    }
  ]);

  return (
    <div className="p-6 bg-background">
      <TaskEntry 
        tasks={tasks} 
        onTasksChange={setTasks}
      />
    </div>
  );
}