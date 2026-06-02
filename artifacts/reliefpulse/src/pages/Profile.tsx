import { useAuth } from "@/lib/auth";
import { useGetMe, useUpdateUser, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Shield, Mail, Phone, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

const profileSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional().or(z.literal('')),
  location: z.string().optional().or(z.literal('')),
});

export default function Profile() {
  const { user: authUser } = useAuth();
  const { data: profile, isLoading } = useGetMe({ query: { enabled: !!authUser } });
  const updateMutation = useUpdateUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      phone: "",
      location: "",
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name || "",
        phone: profile.phone || "",
        location: profile.location || "",
      });
    }
  }, [profile, form]);

  const onSubmit = (data: z.infer<typeof profileSchema>) => {
    if (!profile) return;
    
    updateMutation.mutate({ id: profile.id, data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        toast({ title: "Profile Updated", description: "Your identification record has been updated." });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Update Failed", description: "Could not save profile changes." });
      }
    });
  };

  if (isLoading || !profile) return <div className="p-6">Loading profile...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Personnel Dossier</h1>
        <p className="text-muted-foreground">Manage your identification and clearance parameters.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardContent className="pt-6 flex flex-col items-center text-center">
            <Avatar className="w-24 h-24 mb-4 border-2 border-primary/20">
              <AvatarImage src={profile.avatar || undefined} />
              <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                {profile.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <h2 className="text-xl font-bold">{profile.name}</h2>
            <div className="mt-2 space-y-2 w-full">
              <Badge variant="outline" className="w-full justify-center capitalize py-1 text-sm border-primary text-primary">
                <Shield className="w-3 h-3 mr-2" /> Clearance: {profile.role.replace('_', ' ')}
              </Badge>
              <Badge variant={profile.status === 'active' ? 'secondary' : 'outline'} className="w-full justify-center">
                Status: {profile.status || 'Active'}
              </Badge>
            </div>
            
            <div className="mt-6 w-full space-y-3 text-sm text-left">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4" /> <span className="truncate text-foreground">{profile.email}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4" /> <span className="text-foreground">{profile.phone || 'No comm line listed'}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4" /> <span className="text-foreground">{profile.location || 'Location unverified'}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Update Specifications</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Designation / Name</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Comm Line (Phone)</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Base Location</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="pt-4">
                  <Button type="submit" disabled={updateMutation.isPending}>
                    {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Save Modifications
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
