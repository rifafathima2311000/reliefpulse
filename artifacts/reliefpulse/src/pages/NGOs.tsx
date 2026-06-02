import { useState } from "react";
import { 
  useListNgos,
  useCreateNgo,
  getListNgosQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Search, Building2, Users, HeartHandshake, Loader2, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ngoSchema = z.object({
  name: z.string().min(3),
  registrationNumber: z.string().min(3),
  location: z.string().min(3),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  focusAreas: z.string().optional(),
});

export default function NGOs() {
  const [search, setSearch] = useState("");
  const { data: ngos, isLoading } = useListNgos();
  const [open, setOpen] = useState(false);

  const filteredNgos = ngos?.filter(n => 
    n.name.toLowerCase().includes(search.toLowerCase()) || 
    (n.focusAreas && n.focusAreas.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">NGO Network</h1>
          <p className="text-muted-foreground">Directory of accredited non-governmental partners.</p>
        </div>
        <CreateNgoModal open={open} setOpen={setOpen} />
      </div>

      <div className="flex items-center gap-4 w-full sm:w-96">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground ml-6 mt-6" />
        <Input
          placeholder="Search organizations or focus areas..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
        </div>
      ) : filteredNgos?.length === 0 ? (
        <div className="text-center p-12 bg-card border rounded-xl text-muted-foreground">
          No organizations found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredNgos?.map((ngo) => (
            <Card key={ngo.id} className="flex flex-col">
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-primary" />
                      {ngo.name}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground font-mono">ID: {ngo.registrationNumber}</p>
                  </div>
                  <Badge variant={ngo.status === 'active' ? 'default' : 'secondary'}>
                    {ngo.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col gap-4 pt-4">
                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Target className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{ngo.focusAreas || 'General Relief Operations'}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-auto p-3 bg-muted/30 rounded-lg border border-border/50">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <HeartHandshake className="w-3 h-3" /> Total Donations
                    </p>
                    <p className="font-semibold">${(ngo.totalDonations || 0).toLocaleString()}</p>
                  </div>
                  <div className="space-y-1 border-l pl-4">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Users className="w-3 h-3" /> Active Volunteers
                    </p>
                    <p className="font-semibold">{ngo.volunteerCount || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function CreateNgoModal({ open, setOpen }: { open: boolean, setOpen: (v: boolean) => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateNgo();

  const form = useForm<z.infer<typeof ngoSchema>>({
    resolver: zodResolver(ngoSchema),
    defaultValues: {
      name: "",
      registrationNumber: "",
      location: "",
      email: "",
      phone: "",
      focusAreas: "",
    },
  });

  const onSubmit = (data: z.infer<typeof ngoSchema>) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListNgosQueryKey() });
        toast({ title: "NGO Registered", description: "Organization added to directory." });
        setOpen(false);
        form.reset();
      },
      onError: () => {
        toast({ variant: "destructive", title: "Action Failed", description: "Could not register NGO." });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Register NGO
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Register Partner Organization</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Organization Name</FormLabel>
                  <FormControl><Input placeholder="Global Relief Foundation" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="registrationNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gov Reg. Number</FormLabel>
                    <FormControl><Input placeholder="ORG-12345" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>HQ Location</FormLabel>
                    <FormControl><Input placeholder="City, Country" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Email</FormLabel>
                    <FormControl><Input type="email" placeholder="contact@org.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Phone</FormLabel>
                    <FormControl><Input placeholder="+1..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="focusAreas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Primary Focus Areas</FormLabel>
                  <FormControl><Input placeholder="Medical, Food Distribution, etc." {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Register Organization
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
