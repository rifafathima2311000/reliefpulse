import { useParams } from "wouter";
import { 
  useGetReliefCenter, 
  useListInventory 
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Phone, Users, Box, AlertTriangle } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";

export default function CenterDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");

  const { data: center, isLoading: centerLoading } = useGetReliefCenter(id, { query: { enabled: !!id } });
  const { data: inventory, isLoading: invLoading } = useListInventory({ centerId: id }, { query: { enabled: !!id } });

  if (centerLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!center) {
    return <div className="p-6">Center not found.</div>;
  }

  const occupancyRate = (center.currentOccupancy / center.capacity) * 100;
  const isFull = occupancyRate >= 100;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{center.name}</h1>
            <Badge variant={center.status === 'active' ? 'default' : center.status === 'full' ? 'destructive' : 'secondary'}>
              {center.status.toUpperCase()}
            </Badge>
          </div>
          <p className="text-muted-foreground flex items-center gap-2 mt-2">
            <MapPin className="w-4 h-4" /> {center.location}
          </p>
        </div>
        
        <div className="bg-card p-4 border rounded-xl flex items-center gap-6">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Commander</p>
            <p className="font-medium">{center.contactName || 'Unassigned'}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Comm Line</p>
            <p className="font-medium flex items-center gap-1"><Phone className="w-3 h-3" /> {center.contactPhone || 'N/A'}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" /> Capacity & Occupancy
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between font-medium">
                <span>{center.currentOccupancy} Active</span>
                <span className="text-muted-foreground">Max {center.capacity}</span>
              </div>
              <Progress value={occupancyRate} className={`h-3 ${isFull ? '[&>div]:bg-destructive' : ''}`} />
              <p className="text-sm text-muted-foreground text-right">{occupancyRate.toFixed(1)}% Full</p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Box className="w-5 h-5" /> Local Inventory
            </CardTitle>
          </CardHeader>
          <CardContent>
            {invLoading ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Resource</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!inventory || inventory.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No inventory records</TableCell></TableRow>
                  ) : (
                    inventory.map(item => {
                      const isCritical = item.quantity <= item.minThreshold / 2;
                      const isLowStock = item.quantity <= item.minThreshold;
                      
                      return (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.resourceName}</TableCell>
                          <TableCell className="capitalize">{item.category?.replace('_', ' ')}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>
                            {isCritical ? (
                              <Badge variant="destructive" className="flex w-fit items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> Critical
                              </Badge>
                            ) : isLowStock ? (
                              <Badge variant="outline" className="bg-warning/20 text-warning border-warning/50">
                                Low Stock
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                                Adequate
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
