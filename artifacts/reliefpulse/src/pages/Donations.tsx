import { useState } from "react";
import { 
  useListDonations,
  useCreateDonation,
  getListDonationsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { Plus, Search, IndianRupee, Package, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { formatINR, formatINRFull } from "@/lib/formatINR";

const donationSchema = z.object({
  donorName: z.string().min(2),
  donorEmail: z.string().email().optional().or(z.literal('')),
  type: z.enum(["money", "resource"]),
  amount: z.coerce.number().min(0),
  resourceType: z.string().optional(),
  resourceQuantity: z.coerce.number().optional(),
  ngoId: z.coerce.number().optional(),
  message: z.string().optional(),
});

export default function Donations() {
  const [search, setSearch] = useState("");
  const { data: donations, isLoading } = useListDonations();
  const [open, setOpen] = useState(false);

  const filteredDonations = donations?.filter(d => 
    d.donorName.toLowerCase().includes(search.toLowerCase()) || 
    (d.ngoName && d.ngoName.toLowerCase().includes(search.toLowerCase()))
  );

  const totalMoney = donations?.filter(d => d.type === 'money').reduce((acc, d) => acc + d.amount, 0) ?? 0;
  const totalResources = donations?.filter(d => d.type === 'resource').reduce((acc, d) => acc + (d.resourceQuantity || 0), 0) ?? 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Relief Funding & Assets</h1>
          <p className="text-muted-foreground">Track financial contributions and material donations.</p>
        </div>
        <CreateDonationModal open={open} setOpen={setOpen} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardDescription className="font-semibold text-primary flex items-center gap-2">
              <IndianRupee className="w-4 h-4" /> Treasury (Financial Donations)
            </CardDescription>
            <CardTitle className="text-4xl font-mono">
              {formatINR(totalMoney)}
            </CardTitle>
            <p className="text-xs text-muted-foreground pt-1">{formatINRFull(totalMoney)} total received</p>
          </CardHeader>
        </Card>
        <Card className="bg-success/5 border-success/20">
          <CardHeader className="pb-2">
            <CardDescription className="font-semibold text-success flex items-center gap-2">
              <Package className="w-4 h-4" /> Asset Contributions (Material)
            </CardDescription>
            <CardTitle className="text-4xl">
              {totalResources.toLocaleString("en-IN")}
            </CardTitle>
            <p className="text-xs text-muted-foreground pt-1">total resource units donated</p>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle>Contribution Ledger</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search donor or organization..."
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
                    <TableHead>Date</TableHead>
                    <TableHead>Donor</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Value / Quantity</TableHead>
                    <TableHead>Recipient Org</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDonations?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                        No contributions found in ledger.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredDonations?.map((donation) => (
                      <TableRow key={donation.id}>
                        <TableCell className="text-muted-foreground text-sm">
                          {format(new Date(donation.createdAt), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell className="font-medium">{donation.donorName}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={donation.type === 'money' ? 'text-primary border-primary/50' : 'text-success border-success/50'}>
                            {donation.type === 'money' ? 'Financial' : 'Material'}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {donation.type === 'money' 
                            ? formatINRFull(donation.amount)
                            : `${donation.resourceQuantity}x ${donation.resourceType?.replace('_', ' ')}`
                          }
                        </TableCell>
                        <TableCell>{donation.ngoName || 'General Fund'}</TableCell>
                        <TableCell>
                          <Badge variant={donation.status === 'completed' ? 'default' : 'secondary'} className={donation.status === 'completed' ? 'bg-success hover:bg-success/90' : ''}>
                            {donation.status}
                          </Badge>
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

function CreateDonationModal({ open, setOpen }: { open: boolean, setOpen: (v: boolean) => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateDonation();

  const form = useForm<z.infer<typeof donationSchema>>({
    resolver: zodResolver(donationSchema),
    defaultValues: {
      donorName: "",
      donorEmail: "",
      type: "money",
      amount: 0,
      resourceType: "",
      resourceQuantity: 0,
      ngoId: undefined,
      message: "",
    },
  });

  const donationType = form.watch("type");

  const onSubmit = (data: z.infer<typeof donationSchema>) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDonationsQueryKey() });
        toast({ title: "Donation Recorded", description: "Contribution added to the ledger." });
        setOpen(false);
        form.reset();
      },
      onError: () => {
        toast({ variant: "destructive", title: "Action Failed", description: "Could not record donation." });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Log Contribution
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Record New Contribution</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="donorName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Donor Entity/Name</FormLabel>
                    <FormControl><Input placeholder="Individual or Corp" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="donorEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email (Optional)</FormLabel>
                    <FormControl><Input type="email" placeholder="receipts@..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contribution Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="money">Financial Fund (₹ INR)</SelectItem>
                      <SelectItem value="resource">Material Asset</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {donationType === "money" ? (
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount (₹ INR)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-muted-foreground font-semibold">₹</span>
                        <Input type="number" className="pl-7" placeholder="0" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="resourceType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Asset Category</FormLabel>
                      <FormControl><Input placeholder="e.g. Blankets" {...field} value={field.value || ''} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="resourceQuantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity</FormLabel>
                      <FormControl><Input type="number" {...field} value={field.value || ''} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <FormField
              control={form.control}
              name="ngoId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Target NGO ID (Optional)</FormLabel>
                  <FormControl><Input type="number" placeholder="Leave empty for general fund" {...field} value={field.value || ''} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button type="submit" className="w-full" disabled={createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Submit to Ledger
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
