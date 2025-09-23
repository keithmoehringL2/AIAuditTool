import { useState } from 'react';
import { Button } from "@/components/ui/button";
import ExportModal from '../ExportModal';

export default function ExportModalExample() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleExport = async (email: string) => {
    setIsLoading(true);
    console.log('Exporting PDF for:', email);
    // Simulate export delay
    setTimeout(() => {
      setIsLoading(false);
      setIsOpen(false);
      console.log('PDF export completed');
    }, 2000);
  };

  return (
    <div className="p-6 bg-background">
      <Button onClick={() => setIsOpen(true)} data-testid="button-open-modal">
        Open Export Modal
      </Button>
      <ExportModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        onExport={handleExport}
        isLoading={isLoading}
      />
    </div>
  );
}