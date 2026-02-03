import { useState, useRef, useEffect } from "react";
import { Card } from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Terminal } from "lucide-react";

interface GhostTerminalProps {
  onCommand: (command: string) => void;
  onPartialCommand?: (partial: string, ghostText: string, hint: string) => void;
}

export function GhostTerminal({ onCommand, onPartialCommand }: GhostTerminalProps) {
  const [input, setInput] = useState("");
  const [ghostText, setGhostText] = useState("");
  const [hint, setHint] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const analyzePartialCommand = (value: string) => {
    const lower = value.toLowerCase().trim();
    
    // Empty input
    if (!lower) {
      setGhostText("");
      setHint("Type a command... Try: /sell, /stock, /audit, or help");
      return;
    }

    // /sell command
    if (lower.startsWith("/sell") || lower.startsWith("sell")) {
      const parts = lower.replace(/^\//, "").split(/\s+/);
      
      if (parts.length === 1) {
        // Just "/sell"
        setGhostText("/sell <product_name> <quantity> <customer_rank>");
        setHint("Enter product name (lemon_tea, cheese, croissant, shampoo)");
      } else if (parts.length === 2) {
        // "/sell cheese"
        setGhostText(`/sell ${parts[1]} <quantity> <customer_rank>`);
        setHint("Enter quantity (how many units to sell)");
      } else if (parts.length === 3) {
        // "/sell cheese 10"
        setGhostText(`/sell ${parts[1]} ${parts[2]} <customer_rank>`);
        setHint("Enter customer rank (seed/sprout/bloom/gaia)");
      } else {
        // Complete command
        setGhostText("");
        setHint("Press Enter to execute");
      }
      return;
    }

    // /stock command
    if (lower.startsWith("/stock") || lower.startsWith("stock")) {
      const parts = lower.replace(/^\//, "").split(/\s+/);
      
      if (parts.length === 1) {
        setGhostText("/stock <product_name>");
        setHint("Enter product name to view inventory details");
      } else {
        setGhostText("");
        setHint("Press Enter to view inventory");
      }
      return;
    }

    // /audit command
    if (lower.startsWith("/audit") || lower.startsWith("audit")) {
      const parts = lower.replace(/^\//, "").split(/\s+/);
      
      if (parts.length === 1) {
        setGhostText("/audit <product_name>");
        setHint("Enter product name to view formula breakdown");
      } else {
        setGhostText("");
        setHint("Press Enter to view audit");
      }
      return;
    }

    // /config command
    if (lower.startsWith("/config") || lower.startsWith("config")) {
      const parts = lower.replace(/^\//, "").split(/\s+/);
      
      if (parts.length === 1) {
        setGhostText("/config set <variable> <value>");
        setHint("Type 'set' then variable name (transport/salaries)");
      } else if (parts.length === 2) {
        setGhostText(`/config set <variable> <value>`);
        setHint("Enter variable name (transport or salaries)");
      } else if (parts.length === 3) {
        setGhostText(`/config set ${parts[2]} <value>`);
        setHint("Enter new value (e.g., 35000)");
      } else {
        setGhostText("");
        setHint("Press Enter to update config");
      }
      return;
    }

    // /calc command
    if (lower.startsWith("/calc") || lower.startsWith("calc")) {
      const parts = lower.replace(/^\//, "").split(/\s+/);
      
      if (parts.length === 1) {
        setGhostText("/calc profit");
        setHint("Type 'profit' to calculate total margin");
      } else {
        setGhostText("");
        setHint("Press Enter to calculate");
      }
      return;
    }

    // Simple commands
    if (["help", "dashboard", "inventory", "transactions"].some(cmd => lower.startsWith(cmd))) {
      setGhostText("");
      setHint("Press Enter to execute");
      return;
    }

    // Unknown command
    setGhostText("");
    setHint("Unknown command. Type 'help' for available commands");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInput(value);
    analyzePartialCommand(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onCommand(input.trim());
      setInput("");
      setGhostText("");
      setHint("Type a command... Try: /sell, /stock, /audit, or help");
    }
  };

  return (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
      <form onSubmit={handleSubmit} className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Terminal className="size-5 text-emerald-400 flex-shrink-0" />
          <div className="flex-1">
            <div className="relative font-mono">
              <Input
                ref={inputRef}
                type="text"
                value={input}
                onChange={handleChange}
                placeholder=">"
                className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 focus:border-emerald-400 focus:ring-emerald-400 font-mono pr-4"
                autoComplete="off"
                spellCheck="false"
              />
            </div>
          </div>
        </div>

        {/* Ghost Text Display */}
        {ghostText && (
          <div className="mb-3 bg-slate-800/50 border border-slate-700 rounded p-3 font-mono text-sm">
            <div className="text-slate-400 text-xs mb-1">[Command Structure]</div>
            <div className="text-cyan-400">
              {ghostText.split(/(<[^>]+>)/).map((part, idx) => {
                if (part.startsWith('<') && part.endsWith('>')) {
                  return (
                    <span key={idx} className="text-yellow-400 bg-yellow-400/10 px-1 rounded">
                      {part}
                    </span>
                  );
                }
                return <span key={idx} className="text-emerald-400">{part}</span>;
              })}
            </div>
            <div className="text-slate-500 text-xs mt-2 flex items-center gap-2">
              <span>↑</span>
              <span>Next Input</span>
            </div>
          </div>
        )}

        {/* Hint Display */}
        {hint && (
          <div className="flex items-start gap-2 text-sm font-mono">
            <span className="text-cyan-400">[Hint]</span>
            <span className="text-slate-300">{hint}</span>
          </div>
        )}
      </form>

      {/* Quick Reference */}
      <div className="px-6 pb-4 border-t border-slate-700 pt-4">
        <div className="text-slate-400 text-xs font-mono mb-2">QUICK REFERENCE:</div>
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <div className="text-slate-500">
            <code className="text-cyan-400">/sell</code> <span className="text-slate-600">→ Process sale</span>
          </div>
          <div className="text-slate-500">
            <code className="text-cyan-400">/stock</code> <span className="text-slate-600">→ Check inventory</span>
          </div>
          <div className="text-slate-500">
            <code className="text-cyan-400">/audit</code> <span className="text-slate-600">→ View formulas</span>
          </div>
          <div className="text-slate-500">
            <code className="text-cyan-400">help</code> <span className="text-slate-600">→ Show all commands</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
