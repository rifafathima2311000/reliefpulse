import { useState } from "react";
import { 
  useGetResourceAllocationReport,
  useGetNgoPerformanceReport,
  useGetDisasterImpactReport
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatINR } from "@/lib/formatINR";

export default function Reports() {
  const [activeTab, setActiveTab] = useState("impact");
  const { toast } = useToast();

  const { data: impactData, isLoading: impactLoading } = useGetDisasterImpactReport();
  const { data: resourceData, isLoading: resourceLoading } = useGetResourceAllocationReport();
  const { data: ngoData, isLoading: ngoLoading } = useGetNgoPerformanceReport();

  const handleExport = () => {
    toast({
      title: "Export Initiated",
      description: "Report data is being compiled for download."
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Operations Reports</h1>
          <p className="text-muted-foreground">Comprehensive reporting and data export.</p>
        </div>
        <Button onClick={handleExport} variant="outline">
          <Download className="w-4 h-4 mr-2" /> Export CSV
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="impact">Disaster Impact</TabsTrigger>
          <TabsTrigger value="resources">Resource Allocation</TabsTrigger>
          <TabsTrigger value="ngo">NGO Performance</TabsTrigger>
        </TabsList>
        
        <TabsContent value="impact" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Disaster Impact Analysis</CardTitle>
              <CardDescription>Metrics across all registered events.</CardDescription>
            </CardHeader>
            <CardContent>
              {impactLoading ? <Skeleton className="h-64 w-full" /> : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Event</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Affected</TableHead>
                      <TableHead className="text-right">Requests</TableHead>
                      <TableHead className="text-right">Res. Deployed</TableHead>
                      <TableHead className="text-right">Volunteers</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(!impactData || impactData.length === 0) ? (
                      <TableRow><TableCell colSpan={6} className="text-center">No data available</TableCell></TableRow>
                    ) : (
                      impactData.map((d, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium">{d.disasterName}</TableCell>
                          <TableCell className="capitalize">{d.type}</TableCell>
                          <TableCell className="text-right">{d.affectedCount.toLocaleString("en-IN")}</TableCell>
                          <TableCell className="text-right">{d.requestCount.toLocaleString("en-IN")}</TableCell>
                          <TableCell className="text-right">{d.resourcesDeployed.toLocaleString("en-IN")}</TableCell>
                          <TableCell className="text-right">{d.volunteersDeployed.toLocaleString("en-IN")}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resources" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Resource Allocation Overview</CardTitle>
            </CardHeader>
            <CardContent>
              {resourceLoading ? <Skeleton className="h-64 w-full" /> : (
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-4 border-b pb-6">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Units</p>
                      <p className="text-2xl font-bold">{resourceData?.totalResources.toLocaleString("en-IN") || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Available</p>
                      <p className="text-2xl font-bold text-success">{resourceData?.available.toLocaleString("en-IN") || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Deployed</p>
                      <p className="text-2xl font-bold text-primary">{resourceData?.deployed.toLocaleString("en-IN") || 0}</p>
                    </div>
                  </div>
                  
                  <h3 className="font-semibold text-sm">Center Breakdown</h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Center</TableHead>
                        <TableHead className="text-right">Resource Types</TableHead>
                        <TableHead className="text-right">Total Units</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {resourceData?.centerBreakdown?.map((c, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium">{c.centerName}</TableCell>
                          <TableCell className="text-right">{c.resourceCount}</TableCell>
                          <TableCell className="text-right">{c.totalQuantity.toLocaleString("en-IN")}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ngo" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>NGO Partner Performance</CardTitle>
            </CardHeader>
            <CardContent>
              {ngoLoading ? <Skeleton className="h-64 w-full" /> : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Organization</TableHead>
                      <TableHead className="text-right">Funds Raised (₹)</TableHead>
                      <TableHead className="text-right">Volunteers</TableHead>
                      <TableHead className="text-right">Beneficiaries</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(!ngoData || ngoData.length === 0) ? (
                      <TableRow><TableCell colSpan={4} className="text-center">No data available</TableCell></TableRow>
                    ) : (
                      ngoData.map((n, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium">{n.ngoName}</TableCell>
                          <TableCell className="text-right font-mono text-success">{formatINR(n.totalDonations)}</TableCell>
                          <TableCell className="text-right">{n.volunteerCount}</TableCell>
                          <TableCell className="text-right">{n.beneficiariesHelped.toLocaleString("en-IN")}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
