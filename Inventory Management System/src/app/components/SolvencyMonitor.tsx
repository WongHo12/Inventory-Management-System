import { Card } from "@/app/components/ui/card";
import { Progress } from "@/app/components/ui/progress";
import { AlertTriangle, CheckCircle, TrendingUp, DollarSign } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";

interface SolvencyMonitorProps {
  totalRevenue: number;
  netProfit: number;
  maxRewardPool: number;
  actualMPIssued: number;
  solvencyRatio: number;
}

export function SolvencyMonitor({
  totalRevenue,
  netProfit,
  maxRewardPool,
  actualMPIssued,
  solvencyRatio,
}: SolvencyMonitorProps) {
  const getStatus = () => {
    if (solvencyRatio > 90) return { icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50", border: "border-red-200", badge: "bg-red-100 text-red-800", label: "CRITICAL" };
    if (solvencyRatio > 70) return { icon: AlertTriangle, color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200", badge: "bg-orange-100 text-orange-800", label: "WARNING" };
    return { icon: CheckCircle, color: "text-green-600", bg: "bg-green-50", border: "border-green-200", badge: "bg-green-100 text-green-800", label: "HEALTHY" };
  };

  const status = getStatus();
  const StatusIcon = status.icon;

  return (
    <Card className={`bg-white ${status.border} shadow-sm`}>
      <div className={`px-6 py-4 ${status.bg} border-b ${status.border}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <StatusIcon className={`size-6 ${status.color}`} />
            <div>
              <h3 className="font-semibold text-base text-slate-900">Financial Health Monitor</h3>
              <p className="text-sm text-slate-600">Real-time solvency tracking</p>
            </div>
          </div>
          <Badge className={status.badge}>
            {status.label}
          </Badge>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
            <div className="flex items-center gap-2 text-blue-600 mb-1">
              <DollarSign className="size-4" />
              <div className="text-xs font-semibold">Total Revenue</div>
            </div>
            <div className="text-2xl font-bold text-blue-900">${totalRevenue.toFixed(2)}</div>
          </div>

          <div className="p-4 rounded-lg bg-green-50 border border-green-200">
            <div className="flex items-center gap-2 text-green-600 mb-1">
              <TrendingUp className="size-4" />
              <div className="text-xs font-semibold">Net Profit</div>
            </div>
            <div className="text-2xl font-bold text-green-900">${netProfit.toFixed(2)}</div>
            <div className="text-xs text-green-700 mt-1">4.9% margin</div>
          </div>

          <div className="p-4 rounded-lg bg-cyan-50 border border-cyan-200">
            <div className="text-cyan-600 mb-1">
              <div className="text-xs font-semibold">Max Reward Pool</div>
            </div>
            <div className="text-2xl font-bold text-cyan-900">${maxRewardPool.toFixed(2)}</div>
            <div className="text-xs text-cyan-700 mt-1">65% of profit</div>
          </div>

          <div className="p-4 rounded-lg bg-purple-50 border border-purple-200">
            <div className="text-purple-600 mb-1">
              <div className="text-xs font-semibold">Points Issued</div>
            </div>
            <div className="text-2xl font-bold text-purple-900">${actualMPIssued.toFixed(2)}</div>
            <div className="text-xs text-purple-700 mt-1">MP liability</div>
          </div>
        </div>

        <div className="space-y-3 p-4 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Liability Ratio</span>
            <span className={`font-bold text-lg ${status.color}`}>
              {solvencyRatio.toFixed(1)}%
            </span>
          </div>
          <Progress value={solvencyRatio} className="h-3" />
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>Pool retention: {(100 - solvencyRatio).toFixed(1)}%</span>
            <span>Available: ${(maxRewardPool - actualMPIssued).toFixed(2)}</span>
          </div>
        </div>

        {solvencyRatio > 90 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertTriangle className="size-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-red-900 mb-1">Emergency Stop Active</div>
              <div className="text-sm text-red-700">
                Liability exceeds safe threshold. New transactions are blocked until ratio improves.
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
