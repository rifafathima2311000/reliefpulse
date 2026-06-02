import { useParams } from "wouter";
import { 
  useGetDisaster, 
  useListRequests, 
  useListVolunteers 
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { AlertTriangle, MapPin, Users, ClipboardList } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function DisasterDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");

  const { data: disaster, isLoading } = useGetDisaster(id, { query: { enabled: !!id } });
  const { data: requestsData } = useListRequests({ disasterId: id }, { query: { enabled: !!id } });
  const { data: volunteers } = useListVolunteers({ disasterId: id }, { query: { enabled: !!id } });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!disaster) {
    return <div className="p-6">Disaster not found.</div>;
  }

  const requests = requestsData?.data || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{disaster.name}</h1>
            <Badge variant={disaster.severity === 'critical' || disaster.severity === 'high' ? 'destructive' : 'default'}>
              {disaster.severity.toUpperCase()}
            </Badge>
            <Badge variant="outline" className="capitalize">{disaster.status}</Badge>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><AlertTriangle className="w-4 h-4" /> {disaster.type}</span>
            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {disaster.location}</span>
            <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {disaster.affectedCount.toLocaleString()} affected</span>
          </div>
        </div>
        <div className="text-right text-sm">
          <p className="text-muted-foreground">Declared on</p>
          <p className="font-medium">{format(new Date(disaster.startDate), 'PPP')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5" /> Relief Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Resource</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No requests</TableCell></TableRow>
                ) : (
                  requests.slice(0, 5).map(req => (
                    <TableRow key={req.id}>
                      <TableCell className="capitalize">{req.resourceType.replace('_', ' ')}</TableCell>
                      <TableCell>{req.quantity}</TableCell>
                      <TableCell><Badge variant="outline">{req.priority}</Badge></TableCell>
                      <TableCell><Badge variant="secondary">{req.status}</Badge></TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" /> Assigned Volunteers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Skills</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!volunteers || volunteers.length === 0 ? (
                  <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">No volunteers assigned</TableCell></TableRow>
                ) : (
                  volunteers.map(vol => (
                    <TableRow key={vol.id}>
                      <TableCell>{vol.name}</TableCell>
                      <TableCell className="max-w-[150px] truncate" title={vol.skills}>{vol.skills}</TableCell>
                      <TableCell><Badge variant="outline">{vol.status}</Badge></TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
