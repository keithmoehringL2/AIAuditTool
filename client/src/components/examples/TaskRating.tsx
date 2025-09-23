import { useState } from 'react';
import TaskRating, { TaskRatings } from '../TaskRating';
import { Task } from '../TaskEntry';
import { RatingFactor } from '../RatingSlider';

export default function TaskRatingExample() {
  // todo: remove mock functionality
  const mockTask: Task = {
    id: "1",
    name: "Social media content creation",
    description: "Create daily posts for LinkedIn, Twitter, and Instagram",
    category: "marketing"
  };

  const mockFactors: RatingFactor[] = [
    {
      id: "time",
      name: "Time (hrs/month)",
      description: "How much time does the task take to complete each month?",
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
      description: "How much does this task influence revenue?",
      weight: 20,
      rubric: {
        1: "None",
        2: "Minimal impact",
        3: "Indirectly supports",
        4: "Strong pipeline impact",
        5: "Direct sale closure"
      }
    }
  ];

  const [ratings, setRatings] = useState<{ [factorId: string]: number }>({
    time: 3,
    revenue: 2
  });

  const handleRatingChange = (factorId: string, value: number) => {
    setRatings(prev => ({ ...prev, [factorId]: value }));
  };

  return (
    <div className="p-6 bg-background max-w-2xl">
      <TaskRating 
        task={mockTask}
        factors={mockFactors}
        ratings={ratings}
        onRatingChange={handleRatingChange}
      />
    </div>
  );
}