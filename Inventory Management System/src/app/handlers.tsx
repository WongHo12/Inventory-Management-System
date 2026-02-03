import { Card } from "@/app/components/ui/card";
import { toast } from "sonner";

export const createHelpHandler = (addLogEntry: Function) => () => {
  const output = (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 text-white font-mono">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="text-emerald-400 text-lg">⚡</div>
          <h3 className="text-xl font-bold text-emerald-400">[Server] Green Solvency ERP v2.0</h3>
        </div>
        
        <div className="space-y-4">
          <div>
            <div className="text-slate-400 text-sm mb-2">AVAILABLE COMMANDS:</div>
            <div className="space-y-2 text-sm">
              <div className="flex gap-4">
                <code className="text-cyan-400 min-w-[240px]">/sell &lt;qty&gt; &lt;item&gt; [rank]</code>
                <span className="text-slate-300">Process a sale transaction</span>
              </div>
              <div className="flex gap-4">
                <code className="text-cyan-400 min-w-[240px]">/stock [item]</code>
                <span className="text-slate-300">View inventory details</span>
              </div>
              <div className="flex gap-4">
                <code className="text-cyan-400 min-w-[240px]">/audit &lt;item&gt;</code>
                <span className="text-slate-300">Show formula breakdowns</span>
              </div>
              <div className="flex gap-4">
                <code className="text-cyan-400 min-w-[240px]">/calc profit</code>
                <span className="text-slate-300">Calculate total profit margin</span>
              </div>
              <div className="flex gap-4">
                <code className="text-cyan-400 min-w-[240px]">/config set &lt;var&gt; &lt;val&gt;</code>
                <span className="text-slate-300">Update global costs</span>
              </div>
              <div className="flex gap-4">
                <code className="text-cyan-400 min-w-[240px]">dashboard</code>
                <span className="text-slate-300">View financial overview</span>
              </div>
              <div className="flex gap-4">
                <code className="text-cyan-400 min-w-[240px]">inventory</code>
                <span className="text-slate-300">List all products</span>
              </div>
              <div className="flex gap-4">
                <code className="text-cyan-400 min-w-[240px]">transactions</code>
                <span className="text-slate-300">View sales history</span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-700 pt-4">
            <div className="text-slate-400 text-sm mb-2">EXAMPLES:</div>
            <div className="space-y-1 text-sm text-slate-300">
              <div><code className="text-yellow-400">/sell 2 cheese</code> → Sell 2 cheese to Sprout customer</div>
              <div><code className="text-yellow-400">/sell 5 croissant to gaia</code> → Sell 5 croissant to Gaia member</div>
              <div><code className="text-yellow-400">/stock croissant</code> → View Croissant inventory details</div>
              <div><code className="text-yellow-400">/config set transport 35000</code> → Update transport costs</div>
              <div><code className="text-yellow-400">/audit cheese</code> → View Cheese calculation formulas</div>
            </div>
          </div>

          <div className="border-t border-slate-700 pt-4">
            <div className="text-slate-400 text-sm mb-2">RANK MULTIPLIERS:</div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-emerald-400">Seed:</span> <span className="text-slate-300">0.2x</span></div>
              <div><span className="text-emerald-400">Sprout:</span> <span className="text-slate-300">0.7x</span></div>
              <div><span className="text-emerald-400">Bloom:</span> <span className="text-slate-300">0.85x</span></div>
              <div><span className="text-emerald-400">Gaia:</span> <span className="text-slate-300">1.0x</span></div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );

  addLogEntry("Help", output, "info");
};

export const createStockDetailHandler = (
  products: any[],
  addLogEntry: Function,
  getDaysUntilExpiry: Function,
  getTimeMultiplier: Function
) => (params: any) => {
  const { product: productName } = params;
  
  const product = products.find(p => p.name.toLowerCase().includes(productName.toLowerCase()));
  if (!product) {
    const errorOutput = (
      <Card className="bg-red-900/20 border-red-700 font-mono">
        <div className="p-4">
          <div className="text-red-400">[Error] Product "{productName}" not found.</div>
          <div className="text-red-300 text-sm mt-2">Usage: /stock &lt;item_name&gt;</div>
          <div className="text-slate-400 text-sm mt-1">Available: {products.map(p => p.name).join(", ")}</div>
        </div>
      </Card>
    );
    addLogEntry(`/stock ${productName}`, errorOutput, "error");
    toast.error(`Product "${productName}" not found`);
    return;
  }

  const days = getDaysUntilExpiry(product.expiry);
  const timeMult = getTimeMultiplier(days);

  const output = (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 text-white font-mono">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="text-emerald-400">📦</div>
          <h3 className="text-lg font-bold text-emerald-400">[Inventory] {product.name}</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
            <div className="text-slate-400 text-xs">SKU</div>
            <div className="text-white text-lg font-bold">{product.sku}</div>
          </div>
          <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
            <div className="text-slate-400 text-xs">Sell Price</div>
            <div className="text-emerald-400 text-lg font-bold">${product.sellPrice.toFixed(2)}</div>
          </div>
          <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
            <div className="text-slate-400 text-xs">Current Stock</div>
            <div className="text-cyan-400 text-lg font-bold">{product.quantity} units</div>
          </div>
          <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
            <div className="text-slate-400 text-xs">Total Sold</div>
            <div className="text-purple-400 text-lg font-bold">{product.sold} units</div>
          </div>
          <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
            <div className="text-slate-400 text-xs">Weighting (Ω)</div>
            <div className="text-yellow-400 text-lg font-bold">{product.weighting.toFixed(3)}</div>
          </div>
          <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
            <div className="text-slate-400 text-xs">CO₂ Footprint</div>
            <div className="text-green-400 text-lg font-bold">{product.co2}kg</div>
          </div>
          <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
            <div className="text-slate-400 text-xs">Expires In</div>
            <div className={`text-lg font-bold ${days <= 2 ? 'text-red-400' : 'text-white'}`}>{days} days</div>
          </div>
          <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
            <div className="text-slate-400 text-xs">Time Multiplier</div>
            <div className="text-orange-400 text-lg font-bold">{timeMult}x</div>
          </div>
        </div>

        <div className="mt-4 bg-slate-800/30 p-3 rounded border border-slate-700">
          <div className="text-slate-400 text-xs mb-1">STATUS</div>
          <div className="flex items-center gap-2">
            {days <= 1 ? (
              <><span className="text-red-400">🔴</span><span className="text-red-400">URGENT - Expiring soon!</span></>
            ) : days === 2 ? (
              <><span className="text-orange-400">🟠</span><span className="text-orange-400">WARNING - Expires in 2 days</span></>
            ) : product.quantity < 100 ? (
              <><span className="text-yellow-400">🟡</span><span className="text-yellow-400">LOW STOCK</span></>
            ) : (
              <><span className="text-green-400">🟢</span><span className="text-green-400">OKAY</span></>
            )}
          </div>
        </div>
      </div>
    </Card>
  );

  addLogEntry(`/stock ${product.name}`, output);
};

export const createConfigSetHandler = (
  globalCosts: any,
  setGlobalCosts: Function,
  addLogEntry: Function
) => (params: any) => {
  const { variable, value } = params;
  
  if (variable !== 'transport' && variable !== 'salaries') {
    const errorOutput = (
      <Card className="bg-red-900/20 border-red-700 font-mono">
        <div className="p-4">
          <div className="text-red-400">[Error] Invalid variable "{variable}"</div>
          <div className="text-red-300 text-sm mt-2">Usage: /config set &lt;transport|salaries&gt; &lt;value&gt;</div>
          <div className="text-slate-400 text-sm mt-1">Example: /config set transport 35000</div>
        </div>
      </Card>
    );
    addLogEntry(`/config set ${variable} ${value}`, errorOutput, "error");
    toast.error(`Invalid variable: ${variable}`);
    return;
  }

  const oldValue = globalCosts[variable];
  setGlobalCosts({ ...globalCosts, [variable]: value });

  const output = (
    <Card className="bg-gradient-to-br from-emerald-900/20 to-green-900/20 border-emerald-700 font-mono">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="text-emerald-400">⚙️</div>
          <h3 className="text-lg font-bold text-emerald-400">[Config] Variable Updated</h3>
        </div>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Variable:</span>
            <span className="text-cyan-400">{variable}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Old Value:</span>
            <span className="text-slate-300">${oldValue.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">New Value:</span>
            <span className="text-emerald-400 font-bold">${value.toLocaleString()}</span>
          </div>
        </div>

        <div className="mt-4 bg-slate-800/30 p-3 rounded border border-emerald-800">
          <div className="text-emerald-400 text-xs">✓ Configuration saved to localStorage</div>
        </div>
      </div>
    </Card>
  );

  addLogEntry(`/config set ${variable} ${value}`, output, "success");
  toast.success(`Updated ${variable} to $${value.toLocaleString()}`);
};

export const createCalcProfitHandler = (
  products: any[],
  transactions: any[],
  globalCosts: any,
  addLogEntry: Function
) => () => {
  const totalCOGS = products.reduce((sum, p) => sum + (p.sold * p.buyCost), 0);
  const totalRevenue = transactions.reduce((sum, t) => sum + t.revenue, 0);
  const grossProfit = totalRevenue - totalCOGS;
  const operatingExpenses = globalCosts.transport + globalCosts.salaries;
  const netProfitBeforeTax = grossProfit - operatingExpenses;
  const totalProfitMargin = totalRevenue > 0 ? (netProfitBeforeTax / totalRevenue) * 100 : 0;

  const output = (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 text-white font-mono">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="text-emerald-400 text-lg">💰</div>
          <h3 className="text-xl font-bold text-emerald-400">[Profit Calculator] Total Margin Analysis</h3>
        </div>
        
        <div className="space-y-4">
          <div className="bg-slate-800/50 p-4 rounded border border-slate-700">
            <div className="text-slate-400 text-sm mb-3">REVENUE BREAKDOWN:</div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-300">Total Revenue:</span>
                <span className="text-emerald-400 font-bold">${totalRevenue.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Cost of Goods Sold:</span>
                <span className="text-red-400">-${totalCOGS.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-600 pt-2">
                <span className="text-slate-300 font-bold">Gross Profit:</span>
                <span className="text-cyan-400 font-bold">${grossProfit.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 p-4 rounded border border-slate-700">
            <div className="text-slate-400 text-sm mb-3">OPERATING EXPENSES:</div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-300">Transport Costs:</span>
                <span className="text-orange-400">-${globalCosts.transport.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Salaries:</span>
                <span className="text-orange-400">-${globalCosts.salaries.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-slate-600 pt-2">
                <span className="text-slate-300 font-bold">Total OpEx:</span>
                <span className="text-orange-400 font-bold">-${operatingExpenses.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-emerald-900/30 p-4 rounded border border-emerald-700">
            <div className="text-emerald-400 text-sm mb-3">FINAL RESULT:</div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-white font-bold">Net Profit (Before Tax):</span>
                <span className={`text-2xl font-bold ${netProfitBeforeTax >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  ${netProfitBeforeTax.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white font-bold">Total Profit Margin:</span>
                <span className={`text-2xl font-bold ${totalProfitMargin >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {totalProfitMargin.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/30 p-3 rounded border border-slate-700 text-xs">
            <div className="text-slate-400 mb-1">FORMULA:</div>
            <div className="text-slate-300">
              Profit Margin = (Gross Profit - Operating Expenses) / Total Revenue × 100%
            </div>
          </div>
        </div>
      </div>
    </Card>
  );

  addLogEntry("/calc profit", output);
};
