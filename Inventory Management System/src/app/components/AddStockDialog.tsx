import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";

interface AddStockDialogProps {
  open: boolean;
  onClose: () => void;
  onAddStock: (code: number, quantity: number, expiry: string) => void;
}

export function AddStockDialog({ open, onClose, onAddStock }: AddStockDialogProps) {
  const [code, setCode] = useState("1");
  const [quantity, setQuantity] = useState("");
  const [expiry, setExpiry] = useState("");

  const handleConfirm = () => {
    const itemCode = parseInt(code, 10);
    const qty = parseInt(quantity, 10);
    
    if (itemCode > 0 && qty > 0 && expiry) {
      onAddStock(itemCode, qty, expiry);
      setCode("1");
      setQuantity("");
      setExpiry("");
      onClose();
    }
  };

  const handleClose = () => {
    setCode("1");
    setQuantity("");
    setExpiry("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Stock</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="code">Item Code</Label>
            <Input
              id="code"
              type="number"
              min="1"
              max="4"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              1: Lemon Tea, 2: Cheese, 3: Croissant, 4: Shampoo
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity to Add</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter quantity"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="expiry">Expiry Date</Label>
            <Input
              id="expiry"
              type="text"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              placeholder="e.g., Mar 15"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleConfirm}
            disabled={!code || !quantity || !expiry}
          >
            Add Stock
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
