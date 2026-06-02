import { useState } from "react";
import { Link } from "wouter";
import { useListDisasters, useCreateDisaster, getListDisastersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Search, AlertTriangle, Eye, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const disasterSchema = z.object({
  name: z.string().min(3),
  type: z.string().min(1),
  severity: z.string().min(1),
  status: z.string().min(1),
  location: z.string().min(3),
  affectedCount: z.coerce.number().min(0),
  startDate: z.string(),
  description: z.string().optional(),
});

export default function Disasters() {
  const [search, setSearch] = useState("");
  const { data: disasters, isLoading } = useListDisasters();
  const [open, setOpen] = useState(false);

  const filteredDisasters = disasters?.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    d.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Disaster Management</h1>
          <p className="text-muted-foreground">Monitor and coordinate active emergency situations.</p>
        </div>
        <CreateDisasterModal open={open} setOpen={setOpen} />
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle>Active Events Register</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search events..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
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
                    <TableHead>Event Name</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDisasters?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                        No disaster events found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredDisasters?.map((disaster) => (
                      <TableRow key={disaster.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {disaster.severity === 'critical' && <AlertTriangle className="w-4 h-4 text-destructive" />}
                            {disaster.name}
                          </div>
                        </TableCell>
                        <TableCell>{disaster.location}</TableCell>
                        <TableCell className="capitalize">{disaster.type}</TableCell>
                        <TableCell>
                          <Badge variant={
                            disaster.severity === 'critical' ? 'destructive' :
                            disaster.severity === 'high' ? 'destructive' :
                            disaster.severity === 'medium' ? 'default' : 'secondary'
                          } className={disaster.severity === 'medium' ? 'bg-warning text-warning-foreground' : ''}>
                            {disaster.severity}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {disaster.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Link href={`/disasters/${disaster.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="w-4 h-4 mr-2" />
                              View
                            </Button>
                          </Link>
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

function CreateDisasterModal({ open, setOpen }: { open: boolean, setOpen: (v: boolean) => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateDisaster();

  const form = useForm<z.infer<typeof disasterSchema>>({
    resolver: zodResolver(disasterSchema),
    defaultValues: {
      name: "",
      type: "flood",
      severity: "medium",
      status: "monitoring",
      location: "",
      affectedCount: 0,
      startDate: new Date().toISOString().split('T')[0],
      description: "",
    },
  });

  const onSubmit = (data: z.infer<typeof disasterSchema>) => {
    // Add time component to date for valid ISO string
    const formattedData = {
      ...data,
      startDate: new Date(data.startDate).toISOString()
    };

    createMutation.mutate({ data: formattedData }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDisastersQueryKey() });
        toast({ title: "Event Logged", description: "Disaster event successfully created." });
        setOpen(false);
        form.reset();
      },
      onError: () => {
        toast({ variant: "destructive", title: "Action Failed", description: "Could not create event." });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Log New Event
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Log Disaster Event</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Name</FormLabel>
                  <FormControl><Input placeholder="e.g. Hurricane Delta" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="flood">Flood</SelectItem>
                        <SelectItem value="cyclone">Cyclone</SelectItem>
                        <SelectItem value="earthquake">Earthquake</SelectItem>
                        <SelectItem value="landslide">Landslide</SelectItem>
                        <SelectItem value="tsunami">Tsunami</SelectItem>
                        <SelectItem value="pandemic">Pandemic</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="severity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Severity Level</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl><Input placeholder="Region/City" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="affectedCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Est. Affected Population</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date</FormLabel>
                    <FormControl><Input type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="monitoring">Monitoring</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full" disabled={createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Event Record
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
