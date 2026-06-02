import { useState } from "react";
import { 
  useListVolunteers,
  useCreateVolunteer,
  getListVolunteersQueryKey
} from "@workspace/api-client-react";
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
import { Plus, Search, Star, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const volunteerSchema = z.object({
  userId: z.coerce.number().min(1),
  skills: z.string().min(2),
  location: z.string().optional(),
  ngoId: z.coerce.number().optional().or(z.literal(0).transform(() => undefined)),
});

export default function Volunteers() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { data: volunteers, isLoading } = useListVolunteers({ status: statusFilter !== "all" ? statusFilter : undefined });
  const [open, setOpen] = useState(false);

  const filteredVolunteers = volunteers?.filter(v => 
    v.name.toLowerCase().includes(search.toLowerCase()) || 
    v.skills.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Volunteer Force</h1>
          <p className="text-muted-foreground">Manage field personnel and assignments.</p>
        </div>
        <CreateVolunteerModal open={open} setOpen={setOpen} />
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <CardTitle>Personnel Roster</CardTitle>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="assigned">Deployed</SelectItem>
                  <SelectItem value="on_leave">On Leave</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search name or skills..."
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
                    <TableHead>Name</TableHead>
                    <TableHead>Primary Skills</TableHead>
                    <TableHead>Affiliation</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Performance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVolunteers?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        No personnel found matching criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredVolunteers?.map((volunteer) => (
                      <TableRow key={volunteer.id}>
                        <TableCell className="font-medium">{volunteer.name}</TableCell>
                        <TableCell className="max-w-[200px] truncate" title={volunteer.skills}>
                          {volunteer.skills}
                        </TableCell>
                        <TableCell>{volunteer.ngoName || <span className="text-muted-foreground">Independent</span>}</TableCell>
                        <TableCell>
                          <Badge variant={
                            volunteer.status === 'available' ? 'default' :
                            volunteer.status === 'assigned' ? 'secondary' : 'outline'
                          } className={volunteer.status === 'available' ? 'bg-success text-success-foreground hover:bg-success/90' : ''}>
                            {volunteer.status.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-mono">{volunteer.missionsCompleted} ops</span>
                            {volunteer.rating ? (
                              <div className="flex items-center text-warning text-xs font-medium">
                                <Star className="w-3 h-3 fill-current mr-1" />
                                {volunteer.rating.toFixed(1)}
                              </div>
                            ) : null}
                          </div>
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

function CreateVolunteerModal({ open, setOpen }: { open: boolean, setOpen: (v: boolean) => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateVolunteer();

  // In a real app, you'd fetch users and NGOs to populate these dropdowns.
  // For this mock, we'll use simple text/number inputs for the IDs as per the schema.
  const form = useForm<z.infer<typeof volunteerSchema>>({
    resolver: zodResolver(volunteerSchema),
    defaultValues: {
      userId: 0,
      skills: "",
      location: "",
      ngoId: undefined,
    },
  });

  const onSubmit = (data: z.infer<typeof volunteerSchema>) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListVolunteersQueryKey() });
        toast({ title: "Personnel Added", description: "Volunteer enlisted in the roster." });
        setOpen(false);
        form.reset();
      },
      onError: () => {
        toast({ variant: "destructive", title: "Action Failed", description: "Could not enlist volunteer." });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Enlist Personnel
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Register Volunteer</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="userId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>User System ID</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="skills"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Professional Skills (Comma separated)</FormLabel>
                  <FormControl><Input placeholder="EMT, Search & Rescue, Logistics" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Location/Base</FormLabel>
                  <FormControl><Input placeholder="City or Region" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="ngoId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Affiliated NGO ID (Optional)</FormLabel>
                  <FormControl><Input type="number" placeholder="Leave empty for independent" {...field} value={field.value || ''} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Complete Enlistment
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
