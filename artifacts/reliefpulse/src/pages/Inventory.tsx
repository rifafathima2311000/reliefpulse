import { useState } from "react";
import { 
  useListInventory,
  useUpdateInventoryItem,
  getListInventoryQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Search, AlertTriangle, AlertCircle, Warehouse } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useDebounce } from "use-debounce";

export default function Inventory() {
  const [search, setSearch] = useState("");
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const { data: inventory, isLoading } = useListInventory({ lowStock: showLowStockOnly ? true : undefined });
  
  const filteredInventory = inventory?.filter(i => 
    i.resourceName?.toLowerCase().includes(search.toLowerCase()) || 
    i.centerName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Stock Inventory</h1>
          <p className="text-muted-foreground">Monitor real-time resource levels across all centers.</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Warehouse className="w-5 h-5" />
              Depot Stock Levels
            </CardTitle>
            <div className="flex items-center gap-4">
              <div className="flex items-center space-x-2 bg-muted/50 p-2 rounded-md border">
                <Switch 
                  id="low-stock" 
                  checked={showLowStockOnly} 
                  onCheckedChange={setShowLowStockOnly} 
                />
                <Label htmlFor="low-stock" className="text-xs cursor-pointer flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 text-warning" />
                  Show Low Stock
                </Label>
              </div>
              <div className="relative w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search resource or center..."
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
                    <TableHead>Resource</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Location Center</TableHead>
                    <TableHead>Current Qty</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInventory?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        No inventory records found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredInventory?.map((item) => {
                      const isLowStock = item.quantity <= item.minThreshold;
                      const isCritical = item.quantity <= item.minThreshold / 2;
                      
                      return (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.resourceName}</TableCell>
                          <TableCell className="capitalize">{item.category?.replace('_', ' ')}</TableCell>
                          <TableCell>{item.centerName}</TableCell>
                          <TableCell>
                            <InventoryQtyInput item={item} />
                          </TableCell>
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
                      );
                    })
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

function InventoryQtyInput({ item }: { item: any }) {
  const [val, setVal] = useState(item.quantity.toString());
  const [debouncedVal] = useDebounce(val, 1000);
  const updateMutation = useUpdateInventoryItem();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Auto-save logic
  useState(() => {
    if (debouncedVal && parseInt(debouncedVal) !== item.quantity && !isNaN(parseInt(debouncedVal))) {
      updateMutation.mutate({ id: item.id, data: { quantity: parseInt(debouncedVal) } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListInventoryQueryKey() });
          toast({ title: "Stock Updated", description: `${item.resourceName} quantity adjusted.` });
        }
      });
    }
  });

  return (
    <div className="flex items-center gap-2">
      <Input 
        type="number" 
        className="w-24 h-8" 
        value={val} 
        onChange={(e) => setVal(e.target.value)} 
      />
      <span className="text-xs text-muted-foreground">/ min {item.minThreshold}</span>
    </div>
  );
}
