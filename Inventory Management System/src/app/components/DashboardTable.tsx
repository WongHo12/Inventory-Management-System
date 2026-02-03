import { Card } from "@/app/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/app/components/ui/table";
import { Badge } from "@/app/components/ui/badge";

interface TableData {
  columns: string[];
  rows: (string | number | React.ReactNode)[][];
}

interface DashboardTableProps {
  title: string;
  subtitle?: string;
  data: TableData;
  variant?: "default" | "success" | "warning" | "danger";
}

export function DashboardTable({ title, subtitle, data, variant = "default" }: DashboardTableProps) {
  const getColors = () => {
    switch (variant) {
      case "success": return { border: "border-green-200", header: "bg-green-50 text-green-900", badge: "bg-green-100 text-green-800" };
      case "warning": return { border: "border-orange-200", header: "bg-orange-50 text-orange-900", badge: "bg-orange-100 text-orange-800" };
      case "danger": return { border: "border-red-200", header: "bg-red-50 text-red-900", badge: "bg-red-100 text-red-800" };
      default: return { border: "border-slate-200", header: "bg-slate-50 text-slate-900", badge: "bg-blue-100 text-blue-800" };
    }
  };

  const colors = getColors();

  return (
    <Card className={`bg-white ${colors.border} shadow-sm`}>
      <div className={`px-6 py-4 ${colors.header} border-b ${colors.border}`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-base">{title}</h3>
            {subtitle && <p className="text-sm opacity-75 mt-0.5">{subtitle}</p>}
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 border-slate-200 hover:bg-slate-100">
              {data.columns.map((col, idx) => (
                <TableHead key={idx} className="text-slate-700 font-semibold">
                  {col}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.rows.map((row, rowIdx) => (
              <TableRow key={rowIdx} className="border-slate-200 hover:bg-slate-50">
                {row.map((cell, cellIdx) => (
                  <TableCell key={cellIdx} className="text-slate-900">
                    {cell}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
