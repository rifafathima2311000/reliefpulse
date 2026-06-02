import { 
  useListNotifications,
  useMarkNotificationRead,
  getListNotificationsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Info, CheckCircle2, AlertTriangle, Check } from "lucide-react";
import { format } from "date-fns";

export default function Notifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: allNotifs, isLoading } = useListNotifications({ userId: user?.id }, { query: { enabled: !!user?.id } });
  const markReadMutation = useMarkNotificationRead();

  const handleMarkRead = (id: number) => {
    markReadMutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
      }
    });
  };

  const getIcon = (type: string) => {
    switch(type) {
      case 'alert': return <AlertTriangle className="w-5 h-5 text-destructive" />;
      case 'warning': return <AlertCircle className="w-5 h-5 text-warning" />;
      case 'success': return <CheckCircle2 className="w-5 h-5 text-success" />;
      default: return <Info className="w-5 h-5 text-primary" />;
    }
  };

  if (isLoading) {
    return <div className="p-6"><Skeleton className="h-64 w-full" /></div>;
  }

  const unreadNotifs = allNotifs?.filter(n => !n.isRead) || [];
  const readNotifs = allNotifs?.filter(n => n.isRead) || [];

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Communications</h1>
          <p className="text-muted-foreground">System alerts and personal notifications.</p>
        </div>
        <Badge variant="secondary" className="text-sm">
          {unreadNotifs.length} Unread
        </Badge>
      </div>

      <Tabs defaultValue="unread" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="unread">Unread ({unreadNotifs.length})</TabsTrigger>
          <TabsTrigger value="all">All Notifications</TabsTrigger>
        </TabsList>
        
        <TabsContent value="unread" className="mt-4 space-y-3">
          {unreadNotifs.length === 0 ? (
            <div className="text-center p-12 bg-card border rounded-xl text-muted-foreground">
              You're all caught up. No new alerts.
            </div>
          ) : (
            unreadNotifs.map(n => (
              <Card key={n.id} className="border-l-4 border-l-primary overflow-hidden">
                <CardContent className="p-4 flex gap-4">
                  <div className="mt-1">{getIcon(n.type)}</div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold text-base">{n.title}</h4>
                      <span className="text-xs text-muted-foreground">{format(new Date(n.createdAt), 'MMM dd, HH:mm')}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleMarkRead(n.id)} title="Mark as read">
                    <Check className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="all" className="mt-4 space-y-3">
          {allNotifs?.length === 0 ? (
            <div className="text-center p-12 bg-card border rounded-xl text-muted-foreground">
              Inbox empty.
            </div>
          ) : (
            allNotifs?.map(n => (
              <Card key={n.id} className={`overflow-hidden ${!n.isRead ? 'border-l-4 border-l-primary bg-muted/10' : 'opacity-70'}`}>
                <CardContent className="p-4 flex gap-4">
                  <div className="mt-1">{getIcon(n.type)}</div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold text-base">{n.title}</h4>
                      <span className="text-xs text-muted-foreground">{format(new Date(n.createdAt), 'MMM dd, HH:mm')}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
                  </div>
                  {!n.isRead && (
                    <Button variant="ghost" size="icon" onClick={() => handleMarkRead(n.id)}>
                      <Check className="w-4 h-4" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
