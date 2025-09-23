import { Button } from "@/components/ui/button";
import { LogOut, FileDown } from "lucide-react";

interface HeaderProps {
  currentStep: number;
  onExportPDF: () => void;
  className?: string;
}

const steps = [
  { id: 1, name: "Tasks", label: "Enter Tasks" },
  { id: 2, name: "Impact", label: "Rate Impact" },
  { id: 3, name: "Readiness", label: "Rate Readiness" },
  { id: 4, name: "Priorities", label: "View Results" }
];

export default function Header({ currentStep, onExportPDF, className = "" }: HeaderProps) {
  return (
    <header className={`bg-background ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
          </div>


          {/* Actions */}
          {currentStep === 4 && (
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={onExportPDF}
                data-testid="button-export-pdf"
              >
                <FileDown className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}