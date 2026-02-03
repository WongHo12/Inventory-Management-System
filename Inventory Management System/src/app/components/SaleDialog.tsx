import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";

interface InventoryItem {
  code: number;
  name: string;
  price: number;
  co2: number;
  supply: number;
  expiry: string;
}

interface SaleDialogProps {
  open: boolean;
  onClose: () => void;
  item: InventoryItem | null;
  onConfirmSale: (quantity: number, rank: string) => void;
}

const RANKS = [
  { value: "seed", label: "Seed (0.2x)", multiplier: 0.2 },
  { value: "sprout", label: "Sprout (0.7x)", multiplier: 0.7 },
  { value: "bloom", label: "Bloom (0.85x)", multiplier: 0.85 },
  { value: "gaia", label: "Gaia (1.0x)", multiplier: 1.0 },
];

export function SaleDialog({ open, onClose, item, onConfirmSale }: SaleDialogProps) {
  const [quantity, setQuantity] = useState("1");
  const [rank, setRank] = useState("sprout");

  const handleConfirm = () => {
    const qty = parseInt(quantity, 10);
    if (qty > 0 && qty <= (item?.supply || 0)) {
      onConfirmSale(qty, rank);
      setQuantity("1");
      setRank("sprout");
    }
  };

  const handleClose = () => {
    setQuantity("1");
    setRank("sprout");
    onClose();
  };

  if (!item) return null;

  const qty = parseInt(quantity, 10) || 0;
  const totalPrice = item.price * qty;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Process Sale - {item.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max={item.supply}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              Available stock: {item.supply} units
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="rank">Customer Rank</Label>
            <Select value={rank} onValueChange={setRank}>
              <SelectTrigger id="rank">
                <SelectValue placeholder="Select rank" />
              </SelectTrigger>
              <SelectContent>
                {RANKS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="pt-4 border-t">
            <div className="flex justify-between items-center">
              <span className="font-semibold">Total Price:</span>
              <span className="text-2xl font-bold">${totalPrice.toFixed(2)}</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleConfirm}
            disabled={qty <= 0 || qty > item.supply}
          >
            Confirm Sale
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
