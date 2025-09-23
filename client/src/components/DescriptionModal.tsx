import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Edit3, FileText } from "lucide-react";

interface DescriptionModalProps {
  taskName: string;
  description: string;
  onDescriptionChange: (description: string) => void;
  trigger?: React.ReactNode;
  className?: string;
}

export default function DescriptionModal({ 
  taskName, 
  description, 
  onDescriptionChange, 
  trigger,
  className = "" 
}: DescriptionModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tempDescription, setTempDescription] = useState(description);

  const handleSave = () => {
    onDescriptionChange(tempDescription);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setTempDescription(description);
    setIsOpen(false);
  };

  const defaultTrigger = (
    <Button 
      variant="ghost" 
      size="sm" 
      className="h-6 w-6 p-0"
      data-testid="button-edit-description"
    >
      {description ? <FileText className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
    </Button>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className={`max-w-md ${className}`} data-testid="description-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <FileText className="w-4 h-4" />
            <span>Task Description</span>
          </DialogTitle>
          <DialogDescription>
            Add details about "{taskName}" to help with automation analysis.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="task-description">Description</Label>
            <Textarea
              id="task-description"
              value={tempDescription}
              onChange={(e) => setTempDescription(e.target.value)}
              placeholder="Describe what this task involves, steps required, tools used, etc..."
              className="min-h-24"
              data-testid="textarea-description"
            />
            <p className="text-xs text-muted-foreground">
              Optional but helpful for better automation recommendations
            </p>
          </div>

          <div className="flex space-x-3 justify-end">
            <Button
              variant="outline"
              onClick={handleCancel}
              data-testid="button-cancel-description"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              data-testid="button-save-description"
            >
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}