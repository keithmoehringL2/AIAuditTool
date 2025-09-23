import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { FileText, Calendar, Trash2, Eye, Plus } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { AuditResult } from "@shared/schema";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const { data: auditResults = [], isLoading, error, refetch } = useQuery<AuditResult[]>({
    queryKey: ["/api/audit-results"],
    enabled: isAuthenticated,
    retry: (failureCount, error) => {
      if (isUnauthorizedError(error as Error)) {
        return false;
      }
      return failureCount < 3;
    },
  });

  // Handle unauthorized errors
  if (error && isUnauthorizedError(error as Error)) {
    toast({
      title: "Unauthorized",
      description: "You are logged out. Logging in again...",
      variant: "destructive",
    });
    setTimeout(() => {
      window.location.href = "/api/login";
    }, 500);
    return null;
  }

  const handleDelete = async (auditId: string) => {
    try {
      const response = await fetch(`/api/audit-results/${auditId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        if (response.status === 401) {
          toast({
            title: "Unauthorized",
            description: "You are logged out. Logging in again...",
            variant: "destructive",
          });
          setTimeout(() => {
            window.location.href = "/api/login";
          }, 500);
          return;
        }
        throw new Error('Failed to delete audit result');
      }

      toast({
        title: "Success",
        description: "Audit result deleted successfully",
      });
      
      refetch();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete audit result",
        variant: "destructive",
      });
    }
  };

  const handleView = (auditId: string) => {
    // Navigate to view audit result - for now we'll just show a toast
    // In a full implementation, this would navigate to a detailed view
    toast({
      title: "Feature Coming Soon",
      description: "Detailed audit view will be available soon",
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Audits</h1>
            <p className="text-muted-foreground">View and manage your saved audit results</p>
          </div>
          <Skeleton className="h-10 w-32" />
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-8 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Audits</h1>
          <p className="text-muted-foreground">View and manage your saved audit results</p>
        </div>
        <Button data-testid="button-new-audit" onClick={() => window.location.href = "/"}>
          <Plus className="h-4 w-4 mr-2" />
          New Audit
        </Button>
      </div>

      {auditResults.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No audits yet</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              You haven't created any automation audits yet. Start your first audit to identify 
              automation opportunities for your team.
            </p>
            <Button data-testid="button-start-first-audit" onClick={() => window.location.href = "/"}>
              <Plus className="h-4 w-4 mr-2" />
              Start Your First Audit
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {auditResults.map((audit) => (
            <Card key={audit.id} className="hover-elevate">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-2" data-testid={`text-audit-title-${audit.id}`}>
                      {audit.title}
                    </CardTitle>
                    <CardDescription className="flex items-center mt-2">
                      <Calendar className="h-4 w-4 mr-1" />
                      {formatDistanceToNow(new Date(audit.createdAt || ''), { addSuffix: true })}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      data-testid={`button-view-audit-${audit.id}`}
                      onClick={() => handleView(audit.id)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      data-testid={`button-delete-audit-${audit.id}`}
                      onClick={() => handleDelete(audit.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                  <Badge variant="secondary" data-testid={`badge-audit-status-${audit.id}`}>
                    Completed
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}