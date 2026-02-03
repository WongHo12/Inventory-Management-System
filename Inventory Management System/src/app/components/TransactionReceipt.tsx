import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { CheckCircle2, TrendingUp, Leaf } from "lucide-react";
import { Separator } from "@/app/components/ui/separator";

interface TransactionReceiptProps {
  itemName: string;
  quantity: number;
  totalPrice: number;
  lpPoints: number;
  mpPoints: number;
  carbonSaved: number;
  mpCashValue: number;
  newStock: number;
  isCritical: boolean;
}

export function TransactionReceipt({
  itemName,
  quantity,
  totalPrice,
  lpPoints,
  mpPoints,
  carbonSaved,
  mpCashValue,
  newStock,
  isCritical,
}: TransactionReceiptProps) {
  return (
    <Card className="border-green-600 bg-green-50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="size-6 text-green-600" />
          <CardTitle className="text-green-900">TRANSACTION CONFIRMED</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="font-semibold">Item: {itemName} x{quantity}</p>
          <p className="text-lg font-bold">Total Price: ${totalPrice.toFixed(2)}</p>
        </div>

        <Separator />

        <div className="space-y-3">
          <p className="font-semibold">Customer Rewards:</p>
          
          <div className="flex items-start gap-3 bg-white p-3 rounded-lg">
            <Leaf className="size-6 text-green-600 mt-0.5" />
            <div>
              <p className="font-semibold text-green-900">🌍 {lpPoints} Status Points</p>
              <p className="text-sm text-muted-foreground">
                Carbon Saved: {carbonSaved.toFixed(3)}kg
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-white p-3 rounded-lg">
            <TrendingUp className="size-6 text-blue-600 mt-0.5" />
            <div>
              <p className="font-semibold text-blue-900">💰 {mpPoints} Membership Points</p>
              <p className="text-sm text-muted-foreground">
                Cash Value: ${mpCashValue.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <p className="font-semibold">Inventory Update:</p>
          <p className={isCritical ? "text-red-600 font-semibold" : ""}>
            {newStock} remaining. Status: {isCritical ? "⚠️ CRITICAL" : "✅ OKAY"}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
