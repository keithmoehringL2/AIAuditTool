import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HelpCircle, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export interface RatingFactor {
  id: string;
  name: string;
  description: string;
  rubric: { [key: number]: string };
  weight: number;
}

interface RatingSliderProps {
  factor: RatingFactor;
  value: number;
  onChange: (value: number) => void;
  className?: string;
}

export default function RatingSlider({ factor, value, onChange, className = "" }: RatingSliderProps) {
  const [showRubric, setShowRubric] = useState(false);

  const handleValueChange = (newValue: number[]) => {
    onChange(newValue[0]);
    console.log(`${factor.name} rating changed to:`, newValue[0]);
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return "text-quadrant-automate-now";
    if (score >= 3) return "text-quadrant-start-prepping";
    if (score >= 2) return "text-accent";
    return "text-muted-foreground";
  };

  const getSliderColor = (score: number) => {
    if (score >= 4) return "[&>.relative>.absolute]:bg-quadrant-automate-now";
    if (score >= 3) return "[&>.relative>.absolute]:bg-quadrant-start-prepping";
    if (score >= 2) return "[&>.relative>.absolute]:bg-accent";
    return "";
  };

  return (
    <Card className={`${className}`} data-testid={`rating-card-${factor.id}`}>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Factor Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <h3 className="font-medium text-sm">{factor.name}</h3>
              <span className="text-xs text-muted-foreground">({factor.weight}%)</span>
              <Dialog open={showRubric} onOpenChange={setShowRubric}>
                <DialogTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6"
                    data-testid={`button-help-${factor.id}`}
                  >
                    <HelpCircle className="w-4 h-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{factor.name} - Rating Guide</DialogTitle>
                    <DialogDescription>{factor.description}</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3">
                    {Object.entries(factor.rubric).map(([score, description]) => (
                      <div key={score} className="flex gap-4 p-3 bg-muted rounded-md">
                        <div className={`font-bold ${getScoreColor(parseInt(score))}`}>
                          {score}
                        </div>
                        <div className="text-sm">{description}</div>
                      </div>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <div className={`text-lg font-bold ${getScoreColor(value)}`} data-testid={`score-${factor.id}`}>
              {value}
            </div>
          </div>

          {/* Description */}
          <p className="text-xs text-muted-foreground">{factor.description}</p>

          {/* Slider */}
          <div className="space-y-2">
            <Slider
              value={[value]}
              onValueChange={handleValueChange}
              max={5}
              min={1}
              step={1}
              className={`w-full ${getSliderColor(value)}`}
              data-testid={`slider-${factor.id}`}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5</span>
            </div>
          </div>

          {/* Current Score Description */}
          {factor.rubric[value] && (
            <div className="p-2 bg-muted rounded-md">
              <p className="text-xs text-muted-foreground">{factor.rubric[value]}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}