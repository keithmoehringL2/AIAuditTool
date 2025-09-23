import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash2, Plus, FileText } from "lucide-react";
import DescriptionModal from "./DescriptionModal";

export interface Task {
  id: string;
  name: string;
  description: string;
  category: string;
}

interface TaskEntryProps {
  tasks: Task[];
  onTasksChange: (tasks: Task[]) => void;
  className?: string;
}

const taskCategories = [
  { value: "marketing", label: "Marketing" },
  { value: "sales", label: "Sales" },
  { value: "operations", label: "Operations" },
  { value: "customer-service", label: "Customer Service" },
  { value: "other", label: "Other" }
];

export default function TaskEntry({ tasks, onTasksChange, className = "" }: TaskEntryProps) {
  const [newTask, setNewTask] = useState<Partial<Task>>({
    name: "",
    description: "",
    category: ""
  });

  const addTask = () => {
    if (newTask.name) {
      const task: Task = {
        id: Date.now().toString(),
        name: newTask.name,
        description: newTask.description || "",
        category: newTask.category || ""
      };
      onTasksChange([...tasks, task]);
      setNewTask({ name: "", description: "", category: "" });
      console.log('Task added:', task.name);
    }
  };

  const removeTask = (taskId: string) => {
    onTasksChange(tasks.filter(task => task.id !== taskId));
    console.log('Task removed:', taskId);
  };

  const updateTask = (taskId: string, field: keyof Task, value: string) => {
    onTasksChange(tasks.map(task => 
      task.id === taskId ? { ...task, [field]: value } : task
    ));
  };

  const getCategoryBadgeColor = (category: string) => {
    switch (category) {
      case "marketing": return "bg-chart-1 text-white";
      case "sales": return "bg-chart-2 text-white";
      case "operations": return "bg-chart-3 text-white";
      case "customer-service": return "bg-chart-4 text-white";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card className={className} data-testid="task-entry-card">
      <CardHeader>
        <CardTitle>Enter Your Tasks</CardTitle>
        <p className="text-sm text-muted-foreground">
          List the tasks your team does regularly (or should be doing). Please be specific. For example, instead of "Social Media Posts", you might list "Generating thoughtleadership posts for LinkedIn". Or, instead of "Lead Nurturing", you might add "New form submission personalized lead follow ups". 
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Tasks Table - Responsive Layout */}
        {tasks.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-medium text-sm">Current Tasks ({tasks.length})</h3>
            
            {/* Mobile Card Layout */}
            <div className="block md:hidden space-y-3">
              {tasks.map((task) => (
                <div key={task.id} className="border rounded-md p-4 space-y-3" data-testid={`task-card-${task.id}`}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1 space-y-3">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Task Name</label>
                        <Input
                          value={task.name}
                          onChange={(e) => updateTask(task.id, 'name', e.target.value)}
                          placeholder="Task name"
                          className="mt-1 min-h-11"
                          data-testid={`input-task-name-${task.id}`}
                        />
                      </div>
                      
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Category</label>
                        <div className="mt-1 space-y-2">
                          <Select 
                            value={task.category} 
                            onValueChange={(value) => updateTask(task.id, 'category', value)}
                          >
                            <SelectTrigger className="min-h-11" data-testid={`select-category-${task.id}`}>
                              <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                              {taskCategories.map((category) => (
                                <SelectItem key={category.value} value={category.value}>
                                  {category.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {task.category && (
                            <Badge className={`text-xs px-2 py-1 ${getCategoryBadgeColor(task.category)}`}>
                              {taskCategories.find(c => c.value === task.category)?.label}
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <DescriptionModal
                            taskName={task.name}
                            description={task.description}
                            onDescriptionChange={(description) => updateTask(task.id, 'description', description)}
                            trigger={
                              <Button variant="outline" size="sm" className="min-h-11">
                                <FileText className="w-3 h-3 mr-1" />
                                {task.description ? "Edit" : "Add"} Description
                              </Button>
                            }
                          />
                        </div>
                      </div>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeTask(task.id)}
                      className="text-destructive hover:text-destructive ml-2 min-h-11 min-w-11"
                      data-testid={`button-remove-task-${task.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {task.description && (
                    <div className="pt-2 border-t">
                      <label className="text-xs font-medium text-muted-foreground">Description</label>
                      <p className="text-sm text-foreground mt-1">{task.description}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table Layout */}
            <div className="hidden md:block border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40%]">Task Name</TableHead>
                    <TableHead className="w-[25%]">Category</TableHead>
                    <TableHead className="w-[20%]">Description</TableHead>
                    <TableHead className="w-[15%]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((task) => (
                    <TableRow key={task.id} data-testid={`task-row-${task.id}`}>
                      <TableCell>
                        <Input
                          value={task.name}
                          onChange={(e) => updateTask(task.id, 'name', e.target.value)}
                          placeholder="Task name"
                          className="border-0 shadow-none p-2 focus-visible:ring-1"
                          data-testid={`input-task-name-${task.id}`}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Select 
                            value={task.category} 
                            onValueChange={(value) => updateTask(task.id, 'category', value)}
                          >
                            <SelectTrigger className="border-0 shadow-none h-8" data-testid={`select-category-${task.id}`}>
                              <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                              {taskCategories.map((category) => (
                                <SelectItem key={category.value} value={category.value}>
                                  {category.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {task.category && (
                            <Badge className={`text-xs px-1.5 py-0.5 ${getCategoryBadgeColor(task.category)}`}>
                              {taskCategories.find(c => c.value === task.category)?.label}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <DescriptionModal
                            taskName={task.name}
                            description={task.description}
                            onDescriptionChange={(description) => updateTask(task.id, 'description', description)}
                          />
                          {task.description && (
                            <span className="text-xs text-muted-foreground truncate max-w-[100px]">
                              {task.description}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTask(task.id)}
                          className="text-destructive hover:text-destructive h-6 w-6 p-0"
                          data-testid={`button-remove-task-${task.id}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Add New Task */}
        <div className="space-y-4">
          <h3 className="font-medium text-sm">Add a Task</h3>
          <div className="border border-dashed rounded-md p-4">
            {/* Mobile-first responsive layout */}
            <div className="space-y-4 md:space-y-0 md:grid md:grid-cols-12 md:gap-4 md:items-end">
              <div className="md:col-span-5">
                <Input
                  value={newTask.name || ""}
                  onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                  placeholder="Task name (required)"
                  className="min-h-11"
                  data-testid="input-new-task-name"
                />
              </div>
              <div className="md:col-span-3">
                <Select 
                  value={newTask.category || ""} 
                  onValueChange={(value) => setNewTask({ ...newTask, category: value })}
                >
                  <SelectTrigger className="min-h-11" data-testid="select-new-task-category">
                    <SelectValue placeholder="Category" />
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
              <div className="flex gap-2 md:col-span-4 md:gap-4">
                <div className="flex-1 md:flex-none">
                  <DescriptionModal
                    taskName={newTask.name || "New Task"}
                    description={newTask.description || ""}
                    onDescriptionChange={(description) => setNewTask({ ...newTask, description })}
                    trigger={
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="w-full min-h-11"
                        data-testid="button-new-task-description"
                      >
                        <FileText className="w-3 h-3 mr-1" />
                        {newTask.description ? "Edit" : "Add"} Desc
                      </Button>
                    }
                  />
                </div>
                <div className="flex-1 md:flex-none">
                  <Button 
                    onClick={addTask}
                    disabled={!newTask.name}
                    className="w-full min-h-11"
                    data-testid="button-add-task"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}