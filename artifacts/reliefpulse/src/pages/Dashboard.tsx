import { 
  useGetDashboardStats, 
  useGetDisasterTimeline, 
  useGetAiPredictions 
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  AlertTriangle, 
  ClipboardList, 
  Users, 
  PackageSearch,
  BrainCircuit,
  TrendingUp,
  AlertCircle,
  IndianRupee,
  HeartHandshake
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend
} from "recharts";
import { Progress } from "@/components/ui/progress";
import { formatINR } from "@/lib/formatINR";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: timeline, isLoading: timelineLoading } = useGetDisasterTimeline();
  const { data: predictions, isLoading: predictionsLoading } = useGetAiPredictions();

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Command Dashboard</h1>
          <p className="text-muted-foreground">Real-time overview of relief operations across India.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-card border border-border rounded-md text-sm font-medium">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
          System Status: Nominal
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Disasters"
          value={stats?.activeDisasters}
          total={stats?.totalDisasters}
          icon={AlertTriangle}
          loading={statsLoading}
          color="text-destructive"
          bg="bg-destructive/10"
        />
        <StatCard
          title="Pending Requests"
          value={stats?.pendingRequests}
          total={stats?.totalRequests}
          icon={ClipboardList}
          loading={statsLoading}
          color="text-warning"
          bg="bg-warning/10"
        />
        <StatCard
          title="Active Volunteers"
          value={stats?.activeVolunteers}
          total={stats?.totalVolunteers}
          icon={Users}
          loading={statsLoading}
          color="text-primary"
          bg="bg-primary/10"
        />
        <StatCard
          title="Resources Deployed"
          value={stats?.resourcesDeployed}
          icon={PackageSearch}
          loading={statsLoading}
          color="text-success"
          bg="bg-success/10"
        />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-2.5 rounded-lg bg-primary/10">
              <IndianRupee className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Total Donations Received</p>
              {statsLoading ? <Skeleton className="h-6 w-24 mt-1" /> : (
                <p className="text-xl font-bold text-primary font-mono">{formatINR(stats?.totalDonations ?? 0)}</p>
              )}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-destructive/5 border-destructive/20">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-2.5 rounded-lg bg-destructive/10">
              <HeartHandshake className="w-5 h-5 text-destructive" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Total Beneficiaries</p>
              {statsLoading ? <Skeleton className="h-6 w-24 mt-1" /> : (
                <p className="text-xl font-bold text-destructive">{(stats?.totalBeneficiaries ?? 0).toLocaleString("en-IN")}</p>
              )}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-warning/5 border-warning/20">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-2.5 rounded-lg bg-warning/10">
              <AlertTriangle className="w-5 h-5 text-warning" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Missing Persons</p>
              {statsLoading ? <Skeleton className="h-6 w-24 mt-1" /> : (
                <p className="text-xl font-bold text-warning">{(stats?.missingPersons ?? 0).toLocaleString("en-IN")}</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Operations Timeline</CardTitle>
            <CardDescription>Incidents and requests over the past 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            {timelineLoading ? (
              <Skeleton className="w-full h-[300px]" />
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timeline || []} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false}
                      axisLine={false}
                    />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--card-foreground))' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="disasters" name="Disasters" stroke="hsl(var(--destructive))" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="requests" name="Requests" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="donations" name="Donations" stroke="hsl(var(--success))" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Intelligence Panel */}
        <Card className="border-primary/20 shadow-md">
          <CardHeader className="bg-primary/5 pb-4 border-b border-primary/10">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-primary" />
              <CardTitle>AI Intelligence</CardTitle>
            </div>
            <CardDescription>Predictive analytics and automated insights</CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-6">
            {predictionsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : predictions ? (
              <>
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-medium">
                    <span>Overall Risk Score</span>
                    <span className={Number(predictions.riskScore) > 75 ? "text-destructive" : Number(predictions.riskScore) > 50 ? "text-warning" : "text-success"}>
                      {Math.round(Number(predictions.riskScore) * 100)}/100
                    </span>
                  </div>
                  <Progress value={Number(predictions.riskScore) * 100} className="h-2" />
                </div>
                
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-warning" /> 
                    Shortage Alerts
                  </h4>
                  {predictions.shortageAlerts.slice(0,3).map((alert, i) => (
                    <div key={i} className="flex justify-between items-center p-2 rounded-md bg-muted/50 border border-border text-sm">
                      <div>
                        <p className="font-medium">{alert.resourceType.replace('_', ' ')}</p>
                        <p className="text-xs text-muted-foreground">{alert.daysUntilShortage} days remaining</p>
                      </div>
                      <Badge variant={alert.severity === 'critical' ? 'destructive' : 'secondary'}>
                        {alert.severity}
                      </Badge>
                    </div>
                  ))}
                  {predictions.shortageAlerts.length === 0 && (
                    <p className="text-sm text-muted-foreground">No impending shortages detected.</p>
                  )}
                </div>
                
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" /> 
                    AI Recommendations
                  </h4>
                  <ul className="space-y-2">
                    {predictions.recommendations.map((rec, i) => (
                      <li key={i} className="text-sm text-muted-foreground pl-4 relative before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:bg-primary before:rounded-full">
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground text-sm">AI analysis currently unavailable.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ 
  title, 
  value, 
  total, 
  icon: Icon, 
  loading,
  color,
  bg
}: { 
  title: string; 
  value?: number; 
  total?: number;
  icon: any;
  loading: boolean;
  color: string;
  bg: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="flex items-baseline gap-2">
                <h2 className="text-3xl font-bold">{(value || 0).toLocaleString("en-IN")}</h2>
                {total !== undefined && (
                  <span className="text-sm text-muted-foreground font-medium">/ {total.toLocaleString("en-IN")}</span>
                )}
              </div>
            )}
          </div>
          <div className={`p-3 rounded-xl ${bg}`}>
            <Icon className={`w-5 h-5 ${color}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
