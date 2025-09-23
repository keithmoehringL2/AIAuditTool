import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FileDown, Mail, CheckCircle, Loader2 } from "lucide-react";

interface ExportModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onExport: (email: string) => void;
  isLoading?: boolean;
  className?: string;
}

export default function ExportModal({ 
  isOpen, 
  onOpenChange, 
  onExport, 
  isLoading = false,
  className = "" 
}: ExportModalProps) {
  const [email, setEmail] = useState("");
  const [isValidEmail, setIsValidEmail] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    setIsValidEmail(validateEmail(value));
  };

  const handleExport = () => {
    if (isValidEmail) {
      console.log('Exporting PDF to email:', email);
      onExport(email);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className={`max-w-md ${className}`} data-testid="export-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <FileDown className="w-5 h-5" />
            <span>Export PDF Report</span>
          </DialogTitle>
          <DialogDescription>
            Enter your email address to receive a comprehensive PDF report with your automation audit results.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Report Preview */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Report Includes:</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <CheckCircle className="w-4 h-4 text-quadrant-automate-now" />
                <span>Interactive quadrant visualization</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <CheckCircle className="w-4 h-4 text-quadrant-automate-now" />
                <span>Complete task priority rankings</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <CheckCircle className="w-4 h-4 text-quadrant-automate-now" />
                <span>Detailed recommendations by quadrant</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <CheckCircle className="w-4 h-4 text-quadrant-automate-now" />
                <span>Individual task scores and analysis</span>
              </div>
            </CardContent>
          </Card>

          {/* Email Input */}
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                placeholder="your.email@company.com"
                className="pl-10"
                disabled={isLoading}
                data-testid="input-export-email"
              />
            </div>
            {email && !isValidEmail && (
              <p className="text-xs text-destructive">Please enter a valid email address</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
              className="flex-1"
              data-testid="button-cancel-export"
            >
              Cancel
            </Button>
            <Button
              onClick={handleExport}
              disabled={!isValidEmail || isLoading}
              className="flex-1"
              data-testid="button-confirm-export"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4 mr-2" />
                  Send Report
                </>
              )}
            </Button>
          </div>

          {/* Privacy Note */}
          <p className="text-xs text-muted-foreground text-center">
            Your email will only be used to send the report. We don't store or share your information.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}