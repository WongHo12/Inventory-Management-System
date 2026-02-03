import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { AlertCircle, Package } from "lucide-react";

interface InventoryItem {
  code: number;
  name: string;
  price: number;
  co2: number;
  supply: number;
  expiry: string;
}

interface InventoryCardProps {
  item: InventoryItem;
  daysUntilExpiry: number;
  onScan: (item: InventoryItem) => void;
}

export function InventoryCard({ item, daysUntilExpiry, onScan }: InventoryCardProps) {
  const getStatusColor = () => {
    if (daysUntilExpiry <= 1) return "bg-red-600 hover:bg-red-700";
    if (daysUntilExpiry === 2) return "bg-orange-600 hover:bg-orange-700";
    if (item.supply < 100) return "bg-yellow-600 hover:bg-yellow-700";
    return "bg-green-600 hover:bg-green-700";
  };

  const getTimeMultiplier = () => {
    if (daysUntilExpiry <= 1) return "2x";
    if (daysUntilExpiry === 2) return "1.5x";
    return "1x";
  };

  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-shadow"
      onClick={() => onScan(item)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{item.name}</CardTitle>
            <p className="text-sm text-muted-foreground">Code: {item.code}</p>
          </div>
          <Badge className={getStatusColor()}>
            {getTimeMultiplier()} Multiplier
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm">Price:</span>
            <span className="font-semibold">${item.price.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm">CO2:</span>
            <span className="text-sm">{item.co2}kg</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">Stock:</span>
            <div className="flex items-center gap-1">
              <Package className="size-4" />
              <span className={item.supply < 100 ? "text-orange-600 font-semibold" : ""}>
                {item.supply}
              </span>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">Expires:</span>
            <div className="flex items-center gap-1">
              {daysUntilExpiry <= 2 && <AlertCircle className="size-4 text-red-600" />}
              <span className={daysUntilExpiry <= 2 ? "text-red-600 font-semibold" : ""}>
                {item.expiry} ({daysUntilExpiry}d)
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
