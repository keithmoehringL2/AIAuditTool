import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import AuditWizard from "@/components/AuditWizard";
import type { User } from "@shared/schema";
import { LogOut, FileText, Plus } from "lucide-react";
import logoImage from "@assets/Ai-Automation-Prioritizer_1758818857461.png";

function Header() {
  const { user, isAuthenticated } = useAuth();

  const getInitials = (user: User | undefined) => {
    if (!user) return "U";
    const first = user.firstName?.charAt(0) || "";
    const last = user.lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  const getDisplayName = (user: User | undefined) => {
    if (!user) return "User";
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user.firstName) {
      return user.firstName;
    }
    if (user.email) {
      return user.email;
    }
    return "User";
  };

  return (
    <header className="border-b bg-background">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <img 
              src={logoImage} 
              alt="AI-Automation Prioritizer" 
              className="h-10 md:h-20"
              data-testid="logo"
            />
          </div>
          
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <a href="/dashboard" className="flex items-center space-x-2 hover-elevate px-3 py-2 rounded-md">
                  <FileText className="h-4 w-4" />
                  <span>My Audits</span>
                </a>
                
                <a href="/" className="flex items-center space-x-2 hover-elevate px-3 py-2 rounded-md">
                  <Plus className="h-4 w-4" />
                  <span>New Audit</span>
                </a>

                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={(user as User)?.profileImageUrl || ""} />
                      <AvatarFallback>
                        {getInitials(user as User)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium" data-testid="text-user-name">
                      {getDisplayName(user as User)}
                    </span>
                  </div>
                  
                  <Button 
                    variant="ghost" 
                    size="sm"
                    data-testid="button-logout"
                    onClick={() => window.location.href = "/api/logout"}
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              </>
            ) : (
              <Button 
                data-testid="button-login" 
                onClick={() => window.location.href = "/api/login"}
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <AuditWizard />
      </main>
    </div>
  );
}