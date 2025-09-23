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
} from "@/components/ui/dialog";
import { Settings, Mail, CheckCircle, Loader2 } from "lucide-react";

interface AutomationRequestModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onRequest: (email: string) => void;
  isLoading?: boolean;
  className?: string;
}

export default function AutomationRequestModal({ 
  isOpen, 
  onOpenChange, 
  onRequest, 
  isLoading = false,
  className = "" 
}: AutomationRequestModalProps) {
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

  const handleRequest = () => {
    if (isValidEmail) {
      console.log('Requesting automation help for email:', email);
      onRequest(email);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className={`max-w-md ${className}`} data-testid="automation-request-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>Get Help Building Your Automations</span>
          </DialogTitle>
          <DialogDescription>
            Enter your email address below and the L2 Digital team will get a copy of your automation priorities report. We'll analyze it and send back a detailed plan for automating each of your top-priority tasks.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Service Preview */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">What We'll Send You:</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <CheckCircle className="w-4 h-4 text-quadrant-automate-now" />
                <span>Detailed automation implementation plan</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <CheckCircle className="w-4 h-4 text-quadrant-automate-now" />
                <span>Personalized consultation with automation experts</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <CheckCircle className="w-4 h-4 text-quadrant-automate-now" />
                <span>Custom recommendations for your top priority tasks</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <CheckCircle className="w-4 h-4 text-quadrant-automate-now" />
                <span>Next steps to start building your automations</span>
              </div>
            </CardContent>
          </Card>

          {/* Email Input */}
          <div className="space-y-2">
            <Label htmlFor="automation-email" className="text-sm font-medium">
              Email Address
            </Label>
            <Input
              id="automation-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              data-testid="input-automation-email"
              className="w-full"
              disabled={isLoading}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
              className="flex-1"
              data-testid="button-automation-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={handleRequest}
              disabled={!isValidEmail || isLoading}
              className="flex-1"
              data-testid="button-automation-request"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4 mr-2" />
                  Send Report
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}