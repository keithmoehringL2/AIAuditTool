import { useState } from 'react';
import RatingSlider, { RatingFactor } from '../RatingSlider';

export default function RatingSliderExample() {
  const [value, setValue] = useState(3);

  // todo: remove mock functionality
  const mockFactor: RatingFactor = {
    id: "time",
    name: "Time (hrs/month)",
    description: "Amount of time invested in doing the work each month",
    weight: 30,
    rubric: {
      1: "<1 hr per month",
      2: "1-5 hrs per month", 
      3: "6-15 hrs per month",
      4: "16-30 hrs per month",
      5: ">30 hrs per month"
    }
  };

  return (
    <div className="p-6 bg-background max-w-md">
      <RatingSlider 
        factor={mockFactor}
        value={value}
        onChange={setValue}
      />
    </div>
  );
}