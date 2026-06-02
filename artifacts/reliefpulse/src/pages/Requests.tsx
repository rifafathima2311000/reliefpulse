import { useState } from "react";
import { 
  useListRequests, 
  useUpdateRequest,
  getListRequestsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, BrainCircuit, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Requests() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { data: requestList, isLoading } = useListRequests({ 
    status: statusFilter !== "all" ? statusFilter : undefined
  });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const updateMutation = useUpdateRequest();

  const requests = requestList?.data || [];
  
  const filteredRequests = requests.filter(r => 
    r.disasterName?.toLowerCase().includes(search.toLowerCase()) || 
    r.location.toLowerCase().includes(search.toLowerCase()) ||
    r.resourceType.toLowerCase().includes(search.toLowerCase())
  );

  const handleStatusChange = (id: number, newStatus: string) => {
    updateMutation.mutate({ id, data: { status: newStatus } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListRequestsQueryKey() });
        toast({ title: "Status Updated", description: "Request workflow status advanced." });
      }
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Relief Requests</h1>
          <p className="text-muted-foreground">Manage and route emergency resource requests.</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <CardTitle>Request Queue</CardTitle>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="fulfilled">Fulfilled</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search location or resource..."
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Event</TableHead>
                    <TableHead>Resource</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Priority / AI Score</TableHead>
                    <TableHead>Status Workflow</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                        No requests found matching criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRequests.map((req) => (
                      <TableRow key={req.id}>
                        <TableCell className="font-mono text-xs text-muted-foreground">REQ-{req.id}</TableCell>
                        <TableCell className="font-medium">{req.disasterName || 'Unknown Event'}</TableCell>
                        <TableCell className="capitalize">{req.resourceType.replace('_', ' ')}</TableCell>
                        <TableCell>{req.quantity}</TableCell>
                        <TableCell className="max-w-[150px] truncate" title={req.location}>{req.location}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge variant={
                              req.priority === 'critical' ? 'destructive' :
                              req.priority === 'high' ? 'destructive' :
                              req.priority === 'medium' ? 'default' : 'secondary'
                            } className={req.priority === 'medium' ? 'bg-warning text-warning-foreground' : ''}>
                              {req.priority}
                            </Badge>
                            {req.aiScore && (
                              <div className="flex items-center gap-1 text-xs text-primary font-medium" title="AI Priority Score">
                                <BrainCircuit className="w-3 h-3" />
                                {req.aiScore.toFixed(1)}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Select 
                            defaultValue={req.status} 
                            onValueChange={(v) => handleStatusChange(req.id, v)}
                            disabled={updateMutation.isPending}
                          >
                            <SelectTrigger className="w-[140px] h-8 text-xs">
                              <div className="flex items-center gap-2">
                                {req.status === 'pending' && <AlertCircle className="w-3 h-3 text-warning" />}
                                {req.status === 'in_progress' && <Clock className="w-3 h-3 text-primary" />}
                                {req.status === 'fulfilled' && <CheckCircle2 className="w-3 h-3 text-success" />}
                                <span className="capitalize">{req.status.replace('_', ' ')}</span>
                              </div>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="assigned">Assigned</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="fulfilled">Fulfilled</SelectItem>
                              <SelectItem value="rejected">Rejected</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
