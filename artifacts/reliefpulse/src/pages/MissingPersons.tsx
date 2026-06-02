import { useState } from "react";
import { 
  useListMissingPersons,
  useCreateMissingPerson,
  getListMissingPersonsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Search, MapPin, UserSquare2, Loader2, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";

const missingSchema = z.object({
  name: z.string().min(2),
  age: z.coerce.number().min(0).max(120),
  gender: z.string().min(1),
  lastSeenLocation: z.string().min(3),
  description: z.string().optional(),
  disasterId: z.coerce.number().optional().or(z.literal(0).transform(() => undefined)),
});

export default function MissingPersons() {
  const [search, setSearch] = useState("");
  const { data: persons, isLoading } = useListMissingPersons();
  const [open, setOpen] = useState(false);

  const filteredPersons = persons?.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.lastSeenLocation.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Missing Persons Registry</h1>
          <p className="text-muted-foreground">National database for separated individuals during crises.</p>
        </div>
        <CreateReportModal open={open} setOpen={setOpen} />
      </div>

      <div className="flex items-center gap-4 w-full sm:w-96">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground ml-6 mt-6" />
        <Input
          placeholder="Search by name or last seen location..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-64 w-full rounded-xl" />)}
        </div>
      ) : filteredPersons?.length === 0 ? (
        <div className="text-center p-12 bg-card border rounded-xl text-muted-foreground">
          No records found matching criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredPersons?.map((person) => (
            <Card key={person.id} className="overflow-hidden flex flex-col relative border-border/60 shadow-sm hover:shadow-md transition-shadow">
              {person.status === 'missing' && (
                <div className="absolute top-0 right-0 left-0 h-1 bg-destructive" />
              )}
              <div className="aspect-square bg-muted flex items-center justify-center border-b relative">
                {person.photoUrl ? (
                  <img src={person.photoUrl} alt={person.name} className="w-full h-full object-cover" />
                ) : (
                  <UserSquare2 className="w-16 h-16 text-muted-foreground/30" />
                )}
                <Badge 
                  className="absolute top-3 right-3 shadow-md"
                  variant={
                    person.status === 'missing' ? 'destructive' :
                    person.status === 'found' ? 'default' : 'secondary'
                  }
                >
                  {person.status.toUpperCase()}
                </Badge>
              </div>
              <CardContent className="p-4 flex-1 flex flex-col">
                <h3 className="font-bold text-lg mb-1 leading-tight">{person.name}</h3>
                <div className="text-sm text-muted-foreground mb-3 flex gap-2">
                  <span>{person.age} yrs</span>
                  <span>•</span>
                  <span className="capitalize">{person.gender}</span>
                </div>
                
                <div className="space-y-2 mt-auto">
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="w-4 h-4 shrink-0 text-muted-foreground mt-0.5" />
                    <span className="line-clamp-2" title={person.lastSeenLocation}>LKA: {person.lastSeenLocation}</span>
                  </div>
                  {person.disasterName && (
                    <div className="flex items-start gap-2 text-sm">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-warning mt-0.5" />
                      <span className="line-clamp-1">{person.disasterName}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function CreateReportModal({ open, setOpen }: { open: boolean, setOpen: (v: boolean) => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateMissingPerson();
  const { user } = useAuth();

  const form = useForm<z.infer<typeof missingSchema>>({
    resolver: zodResolver(missingSchema),
    defaultValues: {
      name: "",
      age: 0,
      gender: "",
      lastSeenLocation: "",
      description: "",
      disasterId: undefined,
    },
  });

  const onSubmit = (data: z.infer<typeof missingSchema>) => {
    if (!user) return;
    
    createMutation.mutate({ 
      data: { ...data, reportedById: user.id } 
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMissingPersonsQueryKey() });
        toast({ title: "Report Filed", description: "Missing person record submitted to national database." });
        setOpen(false);
        form.reset();
      },
      onError: () => {
        toast({ variant: "destructive", title: "Action Failed", description: "Could not file report." });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive">
          <AlertTriangle className="w-4 h-4 mr-2" />
          File Missing Report
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Emergency Missing Person Report</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Legal Name</FormLabel>
                  <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Approximate Age</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender/Sex</FormLabel>
                    <FormControl><Input placeholder="M/F/Other" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="lastSeenLocation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Known Address/Location</FormLabel>
                  <FormControl><Input placeholder="Specific address or intersection" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Physical Description & Clothing</FormLabel>
                  <FormControl><Input placeholder="Height, weight, identifying marks..." {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="disasterId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Associated Event ID (Optional)</FormLabel>
                  <FormControl><Input type="number" placeholder="Disaster Event ID" {...field} value={field.value || ''} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" variant="destructive" disabled={createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Submit to Registry
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
