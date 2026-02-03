import { useState, useRef, useEffect } from "react";
import { Card } from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Search, ChevronRight } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";

interface CommandSuggestion {
  command: string;
  description: string;
}

interface TerminalInputProps {
  onCommand: (command: string) => void;
  suggestions: CommandSuggestion[];
}

export function TerminalInput({ onCommand, suggestions }: TerminalInputProps) {
  const [input, setInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filteredSuggestions = input.trim() 
    ? suggestions.filter(s => 
        s.command.toLowerCase().includes(input.toLowerCase()) ||
        s.description.toLowerCase().includes(input.toLowerCase())
      ).slice(0, 5)
    : suggestions.slice(0, 5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onCommand(input.trim());
      setInput("");
      setShowSuggestions(false);
    }
  };

  return (
    <Card className="bg-white border-slate-300 shadow-sm">
      <form onSubmit={handleSubmit} className="p-4">
        <div className="flex items-center gap-3">
          <Search className="size-5 text-blue-600 flex-shrink-0" />
          <Input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            placeholder="Type command or search... (e.g., 'status', 'sell 2 cheese to gaia', 'add product')"
            className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        
        {showSuggestions && filteredSuggestions.length > 0 && (
          <div className="mt-2 border border-slate-200 rounded-lg bg-white shadow-lg">
            {filteredSuggestions.map((suggestion, idx) => (
              <button
                key={idx}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setInput(suggestion.command);
                  inputRef.current?.focus();
                  setShowSuggestions(false);
                }}
                className="w-full text-left px-3 py-2 hover:bg-blue-50 flex items-center justify-between group first:rounded-t-lg last:rounded-b-lg border-b last:border-b-0"
              >
                <div>
                  <div className="font-semibold text-sm text-slate-900">{suggestion.command}</div>
                  <div className="text-xs text-slate-500">{suggestion.description}</div>
                </div>
                <ChevronRight className="size-4 text-slate-400 group-hover:text-blue-600" />
              </button>
            ))}
          </div>
        )}
      </form>
      
      <div className="px-4 pb-3 flex items-center gap-2 text-xs">
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Quick tip:</Badge>
        <span className="text-slate-600">Try "dashboard" or "sell 5 cheese"</span>
      </div>
    </Card>
  );
}
