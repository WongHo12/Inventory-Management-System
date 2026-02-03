import { Card } from "@/app/components/ui/card";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import { Badge } from "@/app/components/ui/badge";

interface OutputLogProps {
  entries: Array<{
    id: string;
    timestamp: Date;
    command: string;
    output: React.ReactNode;
    type?: "success" | "error" | "info";
  }>;
}

export function OutputLog({ entries }: OutputLogProps) {
  return (
    <Card className="bg-white border-slate-200 shadow-sm">
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
        <h3 className="font-semibold text-slate-900">Activity Feed</h3>
        <p className="text-sm text-slate-600 mt-0.5">Recent commands and system responses</p>
      </div>
      <ScrollArea className="h-[600px]">
        <div className="p-6 space-y-6">
          {entries.length === 0 ? (
            <div className="text-slate-500 text-center py-12">
              <div className="text-sm">No activity yet. Start by typing a command above.</div>
            </div>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="space-y-3">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    {entry.timestamp.toLocaleTimeString()}
                  </Badge>
                  <span className="text-sm text-slate-600">{entry.command}</span>
                </div>
                <div>{entry.output}</div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </Card>
  );
}
