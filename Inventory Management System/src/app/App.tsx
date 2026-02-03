import { useState, useEffect } from "react";
import { GhostTerminal } from "@/app/components/GhostTerminal";
import { OutputLog } from "@/app/components/OutputLog";
import { DashboardTable } from "@/app/components/DashboardTable";
import { SolvencyMonitor } from "@/app/components/SolvencyMonitor";
import { Badge } from "@/app/components/ui/badge";
import { Card } from "@/app/components/ui/card";
import { toast } from "sonner";
import { TrendingUp, Package, AlertCircle, CheckCircle } from "lucide-react";
import { createHelpHandler, createStockDetailHandler, createConfigSetHandler, createCalcProfitHandler } from "@/app/handlers";

interface Product {
  sku: string;
  name: string;
  buyCost: number;
  sellPrice: number;
  co2: number;
  quantity: number;
  sold: number; // Track total units sold
  supply: number; // Original supply for weighting calculation
  expiry: string;
  weighting: number;
}

interface Transaction {
  id: string;
  timestamp: Date;
  product: string;
  quantity: number;
  revenue: number;
  profit: number;
  mpIssued: number;
  lpIssued: number;
  rank: string;
}

interface LogEntry {
  id: string;
  timestamp: Date;
  command: string;
  output: React.ReactNode;
  type?: "success" | "error" | "info";
}

const INITIAL_PRODUCTS: Product[] = [
  { sku: "SKU001", name: "Lemon Tea", buyCost: 1.39, sellPrice: 10.0, co2: 0.24, quantity: 980, sold: 20, supply: 1000, expiry: "2026-03-01", weighting: 0.98 },
  { sku: "SKU002", name: "Cheese", buyCost: 3.13, sellPrice: 67.5, co2: 3.708, quantity: 5525, sold: 100, supply: 5625, expiry: "2026-02-28", weighting: 0.982 },
  { sku: "SKU003", name: "Croissant", buyCost: 0.70, sellPrice: 15.0, co2: 0.726, quantity: 1250, sold: 10000, supply: 11250, expiry: "2026-02-04", weighting: 0.111 },
  { sku: "SKU004", name: "Shampoo", buyCost: 5.21, sellPrice: 37.5, co2: 0.4, quantity: 1500, sold: 0, supply: 1500, expiry: "2026-02-05", weighting: 1.0 },
];

const RANK_MULTIPLIERS: Record<string, number> = {
  seed: 0.2,
  sprout: 0.7,
  bloom: 0.85,
  gaia: 1.0,
};

const CURRENT_DATE = new Date("2026-02-02");

const COMMAND_SUGGESTIONS = [
  { command: "help", description: "Show all available commands" },
  { command: "/sell 2 cheese", description: "Sell items (defaults to Sprout rank)" },
  { command: "/stock cheese", description: "View product inventory details" },
  { command: "/audit croissant", description: "Show formula breakdowns" },
  { command: "/calc profit", description: "Calculate total profit margin" },
  { command: "/config set transport 35000", description: "Update global costs" },
  { command: "dashboard", description: "View complete business overview" },
  { command: "inventory", description: "View all products and stock levels" },
  { command: "transactions", description: "View recent sales history" },
];

function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem("erp_products");
    if (saved) {
      const parsed = JSON.parse(saved);
      // Migrate old data: add sold and supply fields if missing
      return parsed.map((p: any) => ({
        ...p,
        sold: p.sold ?? 0,
        supply: p.supply ?? p.quantity,
        weighting: p.weighting ?? 1.0,
      }));
    }
    return INITIAL_PRODUCTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem("erp_transactions");
    return saved ? JSON.parse(saved).map((t: any) => ({ ...t, timestamp: new Date(t.timestamp) })) : [];
  });

  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [nextSKU, setNextSKU] = useState(5);
  const [globalCosts, setGlobalCosts] = useState(() => {
    const saved = localStorage.getItem("erp_global_costs");
    return saved ? JSON.parse(saved) : { transport: 32000, salaries: 33000 };
  });

  useEffect(() => {
    localStorage.setItem("erp_products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("erp_transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("erp_global_costs", JSON.stringify(globalCosts));
  }, [globalCosts]);

  const addLogEntry = (command: string, output: React.ReactNode, type: "success" | "error" | "info" = "info") => {
    const entry: LogEntry = {
      id: Date.now().toString(),
      timestamp: new Date(),
      command,
      output,
      type,
    };
    setLogEntries((prev) => [entry, ...prev]);
  };

  const getDaysUntilExpiry = (expiryDate: string): number => {
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - CURRENT_DATE.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  const getTimeMultiplier = (daysUntilExpiry: number): number => {
    if (daysUntilExpiry <= 1) return 2.0;
    if (daysUntilExpiry === 2) return 1.5;
    return 1.0;
  };

  const calculateWeighting = (sold: number, supply: number): number => {
    // Formula: weighting = max(0.1, 1 - (sold / supply))
    const ratio = sold / supply;
    return Math.max(0.1, 1 - ratio);
  };

  const calculateFinancials = () => {
    const totalRevenue = transactions.reduce((sum, t) => sum + t.revenue, 0);
    const netProfit = totalRevenue * 0.049;
    const maxRewardPool = netProfit * 0.65;
    const actualMPIssued = transactions.reduce((sum, t) => sum + (t.mpIssued * 0.01), 0);
    const solvencyRatio = maxRewardPool > 0 ? (actualMPIssued / maxRewardPool) * 100 : 0;

    return { totalRevenue, netProfit, maxRewardPool, actualMPIssued, solvencyRatio };
  };

  const parseCommand = (input: string): { action: string; params: any } => {
    const lower = input.toLowerCase().trim();

    // Help command
    if (lower.match(/^(help|\/help|\?|commands)$/)) {
      return { action: "help", params: {} };
    }

    // Dashboard/Status
    if (lower.match(/^(dashboard|status|overview|health|view)$/)) {
      return { action: "dashboard", params: {} };
    }

    // Inventory (all products)
    if (lower.match(/^(inventory|stock|products|catalog|list)$/)) {
      return { action: "inventory", params: {} };
    }

    // Stock for specific product: "stock cheese", "/stock lemon"
    if (lower.match(/^\/?(stock)\s+(.+)$/)) {
      const match = lower.match(/^\/?(stock)\s+(.+)$/);
      return { action: "stock_detail", params: { product: match![2].trim() } };
    }

    // Config set: "/config set transport 35000"
    if (lower.match(/^\/?(config)\s+set\s+(\w+)\s+(\d+)$/)) {
      const match = lower.match(/^\/?(config)\s+set\s+(\w+)\s+(\d+)$/);
      return { action: "config_set", params: { variable: match![2].trim(), value: parseInt(match![3]) } };
    }

    // Calc profit: "/calc profit"
    if (lower.match(/^\/?(calc|calculate)\s+(profit|profits|margin)$/)) {
      return { action: "calc_profit", params: {} };
    }

    // Transactions
    if (lower.match(/^(transactions|history|sales|orders)$/)) {
      return { action: "transactions", params: {} };
    }

    // Sell - flexible patterns with /sell prefix support
    // "/sell 2 cheese", "sell 5 croissant to gaia", "2 cheese gaia", "sell cheese 3"
    const sellPatterns = [
      /\/?sell\s+(\d+)\s+([a-z\s]+?)(?:\s+to\s+|\s+)(seed|sprout|bloom|gaia)?$/i,
      /\/?sell\s+([a-z\s]+?)\s+(\d+)(?:\s+to\s+|\s+)(seed|sprout|bloom|gaia)?$/i,
      /^(\d+)\s+([a-z\s]+?)(?:\s+to\s+|\s+)?(seed|sprout|bloom|gaia)?$/i,
    ];

    for (const pattern of sellPatterns) {
      const match = lower.match(pattern);
      if (match) {
        let qty, product, rank;
        
        if (pattern.source.includes('(\\\\d+)\\\\s+([a-z')) {
          qty = parseInt(match[1]);
          product = match[2].trim();
          rank = match[3] || "sprout";
        } else {
          product = match[1].trim();
          qty = parseInt(match[2]);
          rank = match[3] || "sprout";
        }

        return { action: "sell", params: { quantity: qty, product, rank } };
      }
    }

    // Add product - flexible
    if (lower.match(/^(add|new|create)\s+(product|item|sku)/)) {
      return { action: "add_product", params: {} };
    }

    // Audit/Calculate - show formulas for a product
    // "audit cheese", "calc croissant", "formula shampoo"
    if (lower.match(/^\/?(audit|calc|calculate|formula|explain)\s+(.+)$/)) {
      const match = lower.match(/^\/?(audit|calc|calculate|formula|explain)\s+(.+)$/);
      return { action: "audit", params: { product: match![2].trim() } };
    }

    return { action: "unknown", params: {} };
  };

  const handleSell = (params: any) => {
    try {
      const { quantity, product: productName, rank } = params;

      const product = products.find(p => p.name.toLowerCase().includes(productName.toLowerCase()));
      if (!product) {
        throw new Error(`Product "${productName}" not found. Available: ${products.map(p => p.name).join(", ")}`);
      }

      if (product.quantity < quantity) {
        throw new Error(`Insufficient stock. Only ${product.quantity} units available.`);
      }

      const rankMultiplier = RANK_MULTIPLIERS[rank.toLowerCase()];
      if (!rankMultiplier) {
        throw new Error(`Invalid rank: ${rank}. Use: seed, sprout, bloom, or gaia`);
      }

      const revenue = product.sellPrice * quantity;
      const profit = revenue * 0.049;
      const profitPool = profit * 0.65;
      const daysUntilExpiry = getDaysUntilExpiry(product.expiry);
      const timeMultiplier = getTimeMultiplier(daysUntilExpiry);
      
      // Store old values before calculation
      const oldSold = product.sold;
      const oldWeighting = product.weighting;
      const oldQuantity = product.quantity;
      
      const newSold = product.sold + quantity;
      const newQuantity = product.quantity - quantity;
      const totalSupply = product.supply;
      const newWeighting = calculateWeighting(newSold, totalSupply);

      const lpPoints = Math.floor(quantity * product.co2 * 100);
      const carbonSaved = quantity * product.co2;

      const mpRaw = (product.sellPrice * quantity * 0.049 * 0.65 * newWeighting * rankMultiplier * timeMultiplier) / 0.01;
      const mpPoints = Math.floor(mpRaw);
      const mpCashValue = mpPoints * 0.01;

      // Safety check: MP rewards should not exceed THIS transaction's profit pool
      if (mpCashValue > profitPool) {
        throw new Error(`Transaction blocked: MP rewards ($${mpCashValue.toFixed(2)}) exceed profit pool ($${profitPool.toFixed(2)})`);
      }

      setProducts(products.map(p => 
        p.sku === product.sku 
          ? { ...p, quantity: newQuantity, weighting: newWeighting, sold: newSold }
          : p
      ));

      const transaction: Transaction = {
        id: Date.now().toString(),
        timestamp: new Date(),
        product: product.name,
        quantity,
        revenue,
        profit,
        mpIssued: mpPoints,
        lpIssued: lpPoints,
        rank: rank.charAt(0).toUpperCase() + rank.slice(1),
      };
      setTransactions([transaction, ...transactions]);

      const output = (
        <div className="space-y-4">
          <Card className="bg-green-50 border-green-200">
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle className="size-5 text-green-600" />
                <h4 className="font-semibold text-green-900">Transaction Approved</h4>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-green-700">Product</div>
                  <div className="font-semibold text-green-900">{product.name} × {quantity}</div>
                </div>
                <div>
                  <div className="text-sm text-green-700">Revenue</div>
                  <div className="font-semibold text-green-900">${revenue.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-sm text-green-700">Customer Rank</div>
                  <div className="font-semibold text-green-900">{transaction.rank}</div>
                </div>
                <div>
                  <div className="text-sm text-green-700">New Stock</div>
                  <div className="font-semibold text-green-900">{newQuantity} units</div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="bg-blue-50 border-blue-200">
            <div className="p-6">
              <h4 className="font-semibold text-blue-900 mb-3">Customer Rewards</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-white rounded border border-blue-100">
                  <div>
                    <div className="text-sm text-blue-700">💰 Membership Points</div>
                    <div className="text-xs text-blue-600 mt-0.5">Cash value</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-blue-900">{mpPoints} MP</div>
                    <div className="text-sm text-blue-700">${mpCashValue.toFixed(2)}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-white rounded border border-blue-100">
                  <div>
                    <div className="text-sm text-blue-700">🌍 Loyalty Points</div>
                    <div className="text-xs text-blue-600 mt-0.5">Carbon impact</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-blue-900">{lpPoints} LP</div>
                    <div className="text-sm text-blue-700">{carbonSaved.toFixed(3)}kg CO₂</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="bg-purple-50 border-purple-200">
            <div className="p-6">
              <h4 className="font-semibold text-purple-900 mb-3">🔄 Live Inventory Update</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-purple-200">
                      <th className="text-left py-2 px-3 text-purple-700">SKU</th>
                      <th className="text-right py-2 px-3 text-purple-700">Old Sold</th>
                      <th className="text-right py-2 px-3 text-purple-700">New Sold</th>
                      <th className="text-right py-2 px-3 text-purple-700">Old Stock</th>
                      <th className="text-right py-2 px-3 text-purple-700">New Stock</th>
                      <th className="text-right py-2 px-3 text-purple-700">Old Ω</th>
                      <th className="text-right py-2 px-3 text-purple-700">New Ω</th>
                      <th className="text-left py-2 px-3 text-purple-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-white border-b border-purple-100">
                      <td className="py-2 px-3 font-semibold text-purple-900">{product.name}</td>
                      <td className="py-2 px-3 text-right text-slate-600">{oldSold}</td>
                      <td className="py-2 px-3 text-right font-semibold text-purple-900">{newSold}</td>
                      <td className="py-2 px-3 text-right text-slate-600">{oldQuantity}</td>
                      <td className="py-2 px-3 text-right font-semibold text-purple-900">{newQuantity}</td>
                      <td className="py-2 px-3 text-right text-slate-600">{oldWeighting.toFixed(3)}</td>
                      <td className="py-2 px-3 text-right font-semibold text-purple-900">
                        {newWeighting < oldWeighting ? "🔻 " : ""}{newWeighting.toFixed(3)}
                      </td>
                      <td className="py-2 px-3">
                        {newWeighting < 0.3 ? (
                          <Badge className="bg-red-100 text-red-800">CRITICAL LOW</Badge>
                        ) : newWeighting < 0.5 ? (
                          <Badge className="bg-orange-100 text-orange-800">Low Scarcity</Badge>
                        ) : (
                          <Badge className="bg-green-100 text-green-800">Stable</Badge>
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-3 text-xs text-purple-700 bg-purple-100 p-2 rounded">
                <strong>Formula:</strong> Weighting (Ω) = max(0.1, 1 - (Sold / Supply)) | Supply: {totalSupply} units
              </div>
            </div>
          </Card>

          {newQuantity < 100 && (
            <Card className="bg-orange-50 border-orange-200">
              <div className="p-4 flex items-start gap-3">
                <AlertCircle className="size-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-orange-900">Low Stock Alert</div>
                  <div className="text-sm text-orange-700 mt-1">
                    {product.name} stock is now {newQuantity} units. Consider reordering.
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      );

      addLogEntry(params.product, output, "success");
      toast.success(`Sale recorded: ${quantity}× ${product.name}`);
    } catch (error) {
      toast.error((error as Error).message);
      const errorOutput = (
        <Card className="bg-red-50 border-red-200">
          <div className="p-4">
            <div className="font-semibold text-red-900">Error</div>
            <div className="text-sm text-red-700 mt-1">{(error as Error).message}</div>
          </div>
        </Card>
      );
      addLogEntry("Error", errorOutput, "error");
    }
  };

  const handleDashboard = () => {
    const financials = calculateFinancials();
    const criticalInventory = products.filter(p => {
      const days = getDaysUntilExpiry(p.expiry);
      return days <= 2 || p.quantity < 100;
    });

    const output = (
      <div className="space-y-4">
        <SolvencyMonitor
          totalRevenue={financials.totalRevenue}
          netProfit={financials.netProfit}
          maxRewardPool={financials.maxRewardPool}
          actualMPIssued={financials.actualMPIssued}
          solvencyRatio={financials.solvencyRatio}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-white border-slate-200">
            <div className="p-6">
              <div className="flex items-center gap-2 text-blue-600 mb-2">
                <TrendingUp className="size-5" />
                <div className="text-sm font-semibold">Total Sales</div>
              </div>
              <div className="text-3xl font-bold text-slate-900">{transactions.length}</div>
              <div className="text-sm text-slate-600 mt-1">Completed transactions</div>
            </div>
          </Card>

          <Card className="bg-white border-slate-200">
            <div className="p-6">
              <div className="flex items-center gap-2 text-purple-600 mb-2">
                <Package className="size-5" />
                <div className="text-sm font-semibold">Active Products</div>
              </div>
              <div className="text-3xl font-bold text-slate-900">{products.length}</div>
              <div className="text-sm text-slate-600 mt-1">In catalog</div>
            </div>
          </Card>

          <Card className="bg-white border-slate-200">
            <div className="p-6">
              <div className="flex items-center gap-2 text-orange-600 mb-2">
                <AlertCircle className="size-5" />
                <div className="text-sm font-semibold">Alerts</div>
              </div>
              <div className="text-3xl font-bold text-slate-900">{criticalInventory.length}</div>
              <div className="text-sm text-slate-600 mt-1">Items need attention</div>
            </div>
          </Card>
        </div>

        {criticalInventory.length > 0 && (
          <DashboardTable
            title="Action Required"
            subtitle="Items with low stock or approaching expiry"
            variant="warning"
            data={{
              columns: ["Product", "Stock", "Status", "Days to Expiry", "Multiplier"],
              rows: criticalInventory.map(p => {
                const days = getDaysUntilExpiry(p.expiry);
                const mult = getTimeMultiplier(days);
                return [
                  p.name,
                  p.quantity,
                  p.quantity < 100 ? <Badge className="bg-orange-100 text-orange-800">Low Stock</Badge> : <Badge className="bg-green-100 text-green-800">Normal</Badge>,
                  days,
                  `${mult}x`,
                ];
              }),
            }}
          />
        )}
      </div>
    );

    addLogEntry("Dashboard", output);
  };

  const handleInventory = () => {
    const output = (
      <DashboardTable
        title="Product Catalog"
        subtitle={`${products.length} active products`}
        data={{
          columns: ["SKU", "Product", "Price", "Stock", "Sold", "Weighting (Ω)", "Status", "Expires"],
          rows: products.map(p => {
            const days = getDaysUntilExpiry(p.expiry);
            let status;
            if (days <= 1) status = <Badge className="bg-red-100 text-red-800">Urgent</Badge>;
            else if (days === 2) status = <Badge className="bg-orange-100 text-orange-800">Soon</Badge>;
            else if (p.quantity < 100) status = <Badge className="bg-yellow-100 text-yellow-800">Low</Badge>;
            else status = <Badge className="bg-green-100 text-green-800">Good</Badge>;

            return [
              p.sku,
              p.name,
              `$${p.sellPrice.toFixed(2)}`,
              p.quantity,
              p.sold,
              p.weighting.toFixed(3),
              status,
              `${p.expiry} (${days}d)`,
            ];
          }),
        }}
      />
    );

    addLogEntry("Inventory", output);
  };

  const handleTransactions = () => {
    if (transactions.length === 0) {
      const output = (
        <Card className="bg-slate-50 border-slate-200">
          <div className="p-12 text-center">
            <div className="text-slate-500">No transactions recorded yet</div>
            <div className="text-sm text-slate-400 mt-2">Sales will appear here</div>
          </div>
        </Card>
      );
      addLogEntry("Transactions", output);
      return;
    }

    const output = (
      <DashboardTable
        title="Transaction History"
        subtitle={`Last ${Math.min(20, transactions.length)} transactions`}
        data={{
          columns: ["Time", "Product", "Qty", "Revenue", "Rank", "MP", "LP"],
          rows: transactions.slice(0, 20).map(t => [
            new Date(t.timestamp).toLocaleTimeString(),
            t.product,
            t.quantity,
            `$${t.revenue.toFixed(2)}`,
            t.rank,
            `${t.mpIssued}`,
            `${t.lpIssued}`,
          ]),
        }}
      />
    );

    addLogEntry("Transactions", output);
  };

  const handleAudit = (params: any) => {
    const { product: productName } = params;

    const product = products.find(p => p.name.toLowerCase().includes(productName.toLowerCase()));
    if (!product) {
      toast.error(`Product "${productName}" not found. Available: ${products.map(p => p.name).join(", ")}`);
      return;
    }

    const daysUntilExpiry = getDaysUntilExpiry(product.expiry);
    const timeMultiplier = getTimeMultiplier(daysUntilExpiry);
    const currentWeighting = product.weighting;

    // Example calculation for 1 unit to Sprout rank
    const exampleQty = 1;
    const exampleRank = "sprout";
    const exampleRankMult = RANK_MULTIPLIERS[exampleRank];
    
    const revenue = product.sellPrice * exampleQty;
    const netProfit = revenue * 0.049;
    const profitPool = netProfit * 0.65;
    
    const lpPoints = Math.floor(exampleQty * product.co2 * 100);
    
    const mpRaw = (product.sellPrice * exampleQty * 0.049 * 0.65 * currentWeighting * exampleRankMult * timeMultiplier) / 0.01;
    const mpPoints = Math.floor(mpRaw);
    const mpCashValue = mpPoints * 0.01;

    const output = (
      <div className="space-y-4">
        <Card className="bg-gradient-to-br from-cyan-50 to-blue-50 border-cyan-200">
          <div className="p-6">
            <h4 className="text-lg font-bold text-cyan-900 mb-4">📊 Financial Audit: {product.name}</h4>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="p-3 bg-white rounded border border-cyan-100">
                <div className="text-xs text-cyan-700 font-semibold">Current Price</div>
                <div className="text-2xl font-bold text-cyan-900">$${product.sellPrice.toFixed(2)}</div>
              </div>
              <div className="p-3 bg-white rounded border border-cyan-100">
                <div className="text-xs text-cyan-700 font-semibold">Buy Cost</div>
                <div className="text-2xl font-bold text-cyan-900">$${product.buyCost.toFixed(2)}</div>
              </div>
              <div className="p-3 bg-white rounded border border-cyan-100">
                <div className="text-xs text-cyan-700 font-semibold">Stock / Supply</div>
                <div className="text-2xl font-bold text-cyan-900">{product.quantity} / {product.supply}</div>
              </div>
              <div className="p-3 bg-white rounded border border-cyan-100">
                <div className="text-xs text-cyan-700 font-semibold">Units Sold</div>
                <div className="text-2xl font-bold text-cyan-900">{product.sold}</div>
              </div>
            </div>

            <div className="bg-cyan-100 p-4 rounded-lg">
              <h5 className="font-semibold text-cyan-900 mb-2">Current Multipliers</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-cyan-700">Weighting (Ω):</span>
                  <span className="font-bold text-cyan-900">{currentWeighting.toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-700">Time Multiplier:</span>
                  <span className="font-bold text-cyan-900">{timeMultiplier}x <span className="text-xs">({daysUntilExpiry} days to expiry)</span></span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-700">CO₂ Footprint:</span>
                  <span className="font-bold text-cyan-900">{product.co2}kg per unit</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
          <div className="p-6">
            <h4 className="text-lg font-bold text-amber-900 mb-4">🧮 Example Calculation</h4>
            <div className="text-sm text-amber-700 mb-3">Selling <strong>1 unit</strong> to <strong>Sprout</strong> rank customer:</div>
            
            <div className="space-y-3">
              <div className="bg-white p-4 rounded border border-amber-100">
                <div className="font-semibold text-amber-900 mb-2">Step 1: Revenue Breakdown</div>
                <div className="space-y-1 text-sm font-mono">
                  <div className="flex justify-between">
                    <span className="text-amber-700">Revenue:</span>
                    <span className="text-amber-900">${product.sellPrice.toFixed(2)} × {exampleQty} = <strong>${revenue.toFixed(2)}</strong></span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-700">Net Profit (4.9%):</span>
                    <span className="text-amber-900">${revenue.toFixed(2)} × 0.049 = <strong>${netProfit.toFixed(4)}</strong></span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-700">Profit Pool (65%):</span>
                    <span className="text-amber-900">${netProfit.toFixed(4)} × 0.65 = <strong>${profitPool.toFixed(4)}</strong></span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded border border-amber-100">
                <div className="font-semibold text-amber-900 mb-2">Step 2: MP Calculation</div>
                <div className="space-y-1 text-sm font-mono">
                  <div className="text-amber-700">MP Formula:</div>
                  <div className="bg-amber-50 p-2 rounded text-amber-900 break-words">
                    MP = (Price × Qty × 0.049 × 0.65 × Ω × RankMult × TimeMult) / 0.01
                  </div>
                  <div className="text-amber-700 mt-2">Calculation:</div>
                  <div className="bg-amber-50 p-2 rounded text-amber-900 break-words">
                    = (${product.sellPrice.toFixed(2)} × {exampleQty} × 0.049 × 0.65 × {currentWeighting.toFixed(3)} × {exampleRankMult} × {timeMultiplier}) / 0.01
                  </div>
                  <div className="bg-amber-50 p-2 rounded text-amber-900">
                    = {mpRaw.toFixed(2)} points
                  </div>
                  <div className="flex justify-between pt-2 border-t border-amber-200">
                    <span className="text-amber-700 font-semibold">Final MP:</span>
                    <span className="text-amber-900 font-bold">{mpPoints} MP (${mpCashValue.toFixed(2)})</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded border border-amber-100">
                <div className="font-semibold text-amber-900 mb-2">Step 3: LP Calculation</div>
                <div className="space-y-1 text-sm font-mono">
                  <div className="text-amber-700">LP Formula:</div>
                  <div className="bg-amber-50 p-2 rounded text-amber-900">
                    LP = Qty × CO₂ × 100
                  </div>
                  <div className="bg-amber-50 p-2 rounded text-amber-900">
                    = {exampleQty} × {product.co2} × 100 = {lpPoints} LP
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded border border-amber-100">
                <div className="font-semibold text-amber-900 mb-2">Step 4: Weighting Formula</div>
                <div className="space-y-1 text-sm font-mono">
                  <div className="text-amber-700">Weighting (Ω) Formula:</div>
                  <div className="bg-amber-50 p-2 rounded text-amber-900">
                    Ω = max(0.1, 1 - (Sold / Supply))
                  </div>
                  <div className="bg-amber-50 p-2 rounded text-amber-900">
                    = max(0.1, 1 - ({product.sold} / {product.supply}))
                  </div>
                  <div className="bg-amber-50 p-2 rounded text-amber-900">
                    = max(0.1, 1 - {(product.sold / product.supply).toFixed(4)})
                  </div>
                  <div className="bg-amber-50 p-2 rounded text-amber-900 font-bold">
                    = {currentWeighting.toFixed(3)}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 bg-amber-100 p-3 rounded text-xs text-amber-800">
              <strong>Note:</strong> All customer ranks have different multipliers: Seed (0.2x), Sprout (0.7x), Bloom (0.85x), Gaia (1.0x)
            </div>
          </div>
        </Card>
      </div>
    );

    addLogEntry(`Audit: ${product.name}`, output);
    toast.success(`Audit complete for ${product.name}`);
  };

  const handleCommand = (command: string) => {
    const { action, params } = parseCommand(command);

    switch (action) {
      case "help":
        createHelpHandler(addLogEntry)();
        break;
      case "dashboard":
        handleDashboard();
        break;
      case "sell":
        handleSell(params);
        break;
      case "inventory":
        handleInventory();
        break;
      case "stock_detail":
        createStockDetailHandler(products, addLogEntry, getDaysUntilExpiry, getTimeMultiplier)(params);
        break;
      case "config_set":
        createConfigSetHandler(globalCosts, setGlobalCosts, addLogEntry)(params);
        break;
      case "calc_profit":
        createCalcProfitHandler(products, transactions, globalCosts, addLogEntry)();
        break;
      case "transactions":
        handleTransactions();
        break;
      case "add_product":
        toast.info("Product creation wizard coming soon!");
        break;
      case "audit":
        handleAudit(params);
        break;
      case "unknown":
        const unknownOutput = (
          <Card className="bg-red-900/20 border-red-700 font-mono">
            <div className="p-4">
              <div className="text-red-400">[Error] Unknown command</div>
              <div className="text-red-300 text-sm mt-2">Type <code className="bg-slate-800 px-2 py-1 rounded">help</code> or <code className="bg-slate-800 px-2 py-1 rounded">/help</code> for a list of available commands.</div>
            </div>
          </Card>
        );
        addLogEntry("Unknown", unknownOutput, "error");
        toast.error("Command not recognized. Type 'help' for available commands.");
        break;
    }
  };

  useEffect(() => {
    if (logEntries.length === 0) {
      const welcome = (
        <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 text-white font-mono">
          <div className="p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-emerald-400 text-2xl">⚡</div>
              <div>
                <h2 className="text-2xl font-bold text-emerald-400">[Server] Green Solvency ERP v2.0</h2>
                <p className="text-sm text-slate-400 mt-1">Enterprise Resource Planning System | Ready</p>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              <div className="text-slate-300">
                <span className="text-cyan-400">[System]</span> Server initialized successfully.
              </div>
              <div className="text-slate-300">
                <span className="text-cyan-400">[System]</span> Type <code className="bg-slate-700 px-2 py-1 rounded text-yellow-400">help</code> or <code className="bg-slate-700 px-2 py-1 rounded text-yellow-400">/help</code> for available commands.
              </div>
              <div className="mt-4 bg-slate-800/50 p-4 rounded border border-slate-700">
                <div className="text-slate-400 text-xs mb-2">QUICK START:</div>
                <div className="space-y-1 text-xs text-slate-300">
                  <div><code className="text-cyan-400">dashboard</code> → View financial overview</div>
                  <div><code className="text-cyan-400">/sell 2 cheese</code> → Process a sale</div>
                  <div><code className="text-cyan-400">/stock croissant</code> → Check inventory</div>
                  <div><code className="text-cyan-400">/audit cheese</code> → View formulas</div>
                </div>
              </div>
              <div className="text-slate-400 text-xs mt-4">
                Ready to accept commands...
              </div>
            </div>
          </div>
        </Card>
      );
      addLogEntry("Welcome", welcome, "info");
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 border-b border-blue-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Green Solvency ERP</h1>
              <p className="text-blue-100 text-sm mt-1">Enterprise Resource Planning | v2.0</p>
            </div>
            <div className="flex items-center gap-4">
              <Badge className="bg-white/20 text-white border-white/30">
                Profit Margin: 4.9%
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30">
                Shield: 65%
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        <GhostTerminal onCommand={handleCommand} />
        <OutputLog entries={logEntries} />
      </div>
    </div>
  );
}

export default App;