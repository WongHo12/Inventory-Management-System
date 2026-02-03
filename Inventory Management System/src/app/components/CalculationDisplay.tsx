import { Card } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";

interface CalculationStep {
  label: string;
  formula?: string;
  value: string;
  highlight?: boolean;
}

interface CalculationDisplayProps {
  title: string;
  steps: CalculationStep[];
  result: {
    label: string;
    value: string;
    status: "approved" | "warning" | "rejected";
  };
}

export function CalculationDisplay({ title, steps, result }: CalculationDisplayProps) {
  const getStatusColor = () => {
    switch (result.status) {
      case "approved": return "bg-green-600";
      case "warning": return "bg-orange-600";
      case "rejected": return "bg-red-600";
    }
  };

  return (
    <Card className="bg-slate-900 border-slate-700 p-4">
      <div className="font-mono text-sm">
        <div className="text-cyan-400 font-bold mb-3 border-b border-slate-700 pb-2">
          {title}
        </div>
        
        <div className="space-y-2">
          {steps.map((step, idx) => (
            <div key={idx} className={step.highlight ? "bg-slate-800 p-2 rounded" : ""}>
              <div className="text-slate-400">{step.label}</div>
              {step.formula && (
                <div className="text-yellow-400 text-xs mt-0.5 font-mono">{step.formula}</div>
              )}
              <div className="text-green-400 font-semibold">{step.value}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-700 flex items-center justify-between">
          <div>
            <div className="text-slate-400 text-xs">{result.label}</div>
            <div className="text-white font-bold text-lg">{result.value}</div>
          </div>
          <Badge className={getStatusColor()}>
            {result.status.toUpperCase()}
          </Badge>
        </div>
      </div>
    </Card>
  );
}
