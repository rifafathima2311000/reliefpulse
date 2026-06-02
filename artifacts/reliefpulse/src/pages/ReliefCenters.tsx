import { useState } from "react";
import { Link } from "wouter";
import { 
  useListReliefCenters,
  useCreateReliefCenter,
  getListReliefCentersQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Search, MapPin, Phone, Users, Box, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";

const centerSchema = z.object({
  name: z.string().min(3),
  location: z.string().min(3),
  capacity: z.coerce.number().min(1),
  contactName: z.string().optional(),
  contactPhone: z.string().optional(),
});

export default function ReliefCenters() {
  const [search, setSearch] = useState("");
  const { data: centers, isLoading } = useListReliefCenters();
  const [open, setOpen] = useState(false);

  const filteredCenters = centers?.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Relief Centers</h1>
          <p className="text-muted-foreground">Manage physical operating bases and shelters.</p>
        </div>
        <CreateCenterModal open={open} setOpen={setOpen} />
      </div>

      <div className="flex items-center gap-4 w-full sm:w-96">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground ml-6 mt-6" />
        <Input
          placeholder="Search centers by name or location..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 w-full rounded-xl" />)}
        </div>
      ) : filteredCenters?.length === 0 ? (
        <div className="text-center p-12 bg-card border rounded-xl text-muted-foreground">
          No relief centers found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCenters?.map((center) => {
            const occupancyRate = (center.currentOccupancy / center.capacity) * 100;
            const isFull = occupancyRate >= 100;
            
            return (
              <Card key={center.id} className="flex flex-col">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start gap-4">
                    <CardTitle className="text-lg line-clamp-1">{center.name}</CardTitle>
                    <Badge variant={center.status === 'active' ? 'default' : center.status === 'full' ? 'destructive' : 'secondary'}>
                      {center.status}
                    </Badge>
                  </div>
                  <CardDescription className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {center.location}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3"/> Occupancy</span>
                      <span className="font-medium">{center.currentOccupancy} / {center.capacity}</span>
                    </div>
                    <Progress value={occupancyRate} className={`h-2 ${isFull ? '[&>div]:bg-destructive' : ''}`} />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm mt-auto pt-4 border-t">
                    <div className="flex flex-col">
                      <span className="text-muted-foreground text-xs mb-1 flex items-center gap-1"><Box className="w-3 h-3"/> Resource Types</span>
                      <span className="font-medium">{center.resourceCount || 0} registered</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-muted-foreground text-xs mb-1 flex items-center gap-1"><Phone className="w-3 h-3"/> Commander</span>
                      <span className="font-medium truncate" title={center.contactName || 'Unassigned'}>{center.contactName || 'Unassigned'}</span>
                    </div>
                  </div>
                  
                  <Link href={`/relief-centers/${center.id}`} className="mt-2">
                    <Button variant="outline" className="w-full">View Center Ops</Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CreateCenterModal({ open, setOpen }: { open: boolean, setOpen: (v: boolean) => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateReliefCenter();

  const form = useForm<z.infer<typeof centerSchema>>({
    resolver: zodResolver(centerSchema),
    defaultValues: {
      name: "",
      location: "",
      capacity: 1000,
      contactName: "",
      contactPhone: "",
    },
  });

  const onSubmit = (data: z.infer<typeof centerSchema>) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReliefCentersQueryKey() });
        toast({ title: "Center Established", description: "New relief center registered in system." });
        setOpen(false);
        form.reset();
      },
      onError: () => {
        toast({ variant: "destructive", title: "Action Failed", description: "Could not create center." });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Establish Center
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Register Relief Center</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Facility Name</FormLabel>
                  <FormControl><Input placeholder="e.g. Sector 4 Main Shelter" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location Address</FormLabel>
                  <FormControl><Input placeholder="Full address or coordinates" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="capacity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Max Personnel Capacity</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="contactName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Commander Name</FormLabel>
                    <FormControl><Input placeholder="Officer in charge" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="contactPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Emergency Comm Line</FormLabel>
                    <FormControl><Input placeholder="+1..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full" disabled={createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Register Facility
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
