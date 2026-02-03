import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { AlertTriangle, CheckCircle, Sunrise, TrendingUp } from "lucide-react";
import { Alert, AlertDescription } from "@/app/components/ui/alert";

interface CriticalItem {
  name: string;
  daysUntilExpiry: number;
  multiplier: string;
  supply: number;
}

interface MorningBriefingProps {
  criticalItems: CriticalItem[];
  profitMargin: number;
}

export function MorningBriefing({ criticalItems, profitMargin }: MorningBriefingProps) {
  return (
    <Card className="border-orange-500 bg-orange-50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sunrise className="size-6 text-orange-600" />
          <CardTitle className="text-orange-900">🌅 MORNING BRIEFING</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {criticalItems.length > 0 ? (
          <div className="space-y-3">
            {criticalItems.map((item, index) => (
              <Alert key={index} className="bg-red-50 border-red-300">
                <AlertTriangle className="size-4 text-red-600" />
                <AlertDescription className="text-red-900">
                  <p className="font-semibold">🚨 CRITICAL ALERT</p>
                  <p>
                    {item.name} expires in {item.daysUntilExpiry} day{item.daysUntilExpiry !== 1 ? "s" : ""}. 
                    Reward Multiplier increased to {item.multiplier}.
                  </p>
                  <p className="text-sm mt-1">
                    💡 Action Item: Place {item.name} near the front for clearance. 
                    Current stock: {item.supply} units.
                  </p>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        ) : (
          <Alert className="bg-green-50 border-green-300">
            <CheckCircle className="size-4 text-green-600" />
            <AlertDescription className="text-green-900">
              ✅ All items have sufficient shelf life. No critical alerts.
            </AlertDescription>
          </Alert>
        )}

        <Alert className="bg-blue-50 border-blue-300">
          <TrendingUp className="size-4 text-blue-600" />
          <AlertDescription className="text-blue-900">
            <p className="font-semibold">💰 Solvency Check</p>
            <p>Current Profit Margin is stable at {profitMargin}%.</p>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
