import React, { useState, useRef, useEffect } from 'react';
import { Search, Command, ArrowRight, X } from 'lucide-react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { useSpatialStore } from '../../store/useSpatialStore';
import { MnemosNode } from '../../types';

export const TopSearch: React.FC = () => {
  const { searchQuery, setSearchQuery, nodes } = useKnowledgeStore();
  const { flyToNode } = useSpatialStore();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const matchingNodes = React.useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return nodes
      .filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q) ||
          n.rawContent.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q)) ||
          (n.fileMetadata?.fileName.toLowerCase().includes(q) ?? false)
      )
      .slice(0, 6);
  }, [searchQuery, nodes]);

  const handleSelectNode = (node: MnemosNode) => {
    flyToNode(node.id, node.position);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, matchingNodes.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + matchingNodes.length) % Math.max(1, matchingNodes.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (matchingNodes.length > 0 && matchingNodes[selectedIndex]) {
        handleSelectNode(matchingNodes[selectedIndex]);
      }
    }
  };

  return (
    <div className="relative w-full max-w-md pointer-events-auto">
      <div className="relative flex items-center bg-slate-900/80 backdrop-blur-xl border border-slate-700/60 rounded-2xl shadow-2xl shadow-sky-950/20 px-3.5 py-2 transition-all focus-within:border-sky-500/80 focus-within:ring-2 focus-within:ring-sky-500/20">
        <Search className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(0);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search stars, PDFs, notes, or tags..."
          className="w-full bg-transparent text-xs sm:text-sm text-slate-100 placeholder-slate-400 outline-none font-medium"
        />

        {searchQuery ? (
          <button
            onClick={() => {
              setSearchQuery('');
              setIsOpen(false);
            }}
            className="p-1 text-slate-400 hover:text-slate-200 transition mr-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : null}

        <div className="flex items-center gap-1.5 ml-2 shrink-0">
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-800/80 border border-slate-700 rounded-md">
            <Command className="w-2.5 h-2.5" /> K
          </kbd>
          <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
        </div>
      </div>

      {/* Autocomplete Dropdown List */}
      {isOpen && matchingNodes.length > 0 && (
        <div className="absolute left-0 right-0 mt-2 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl overflow-hidden divide-y divide-slate-800/60 z-40">
          {matchingNodes.map((node, index) => {
            const isHighlighted = index === selectedIndex;
            return (
              <button
                key={node.id}
                onClick={() => handleSelectNode(node)}
                onMouseEnter={() => setSelectedIndex(index)}
                className={`w-full flex items-center justify-between p-3 text-left transition cursor-pointer ${
                  isHighlighted ? 'bg-sky-500/10 text-sky-200' : 'text-slate-300 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: node.colorHex }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-200 truncate">{node.title}</div>
                    <div className="text-[11px] text-slate-400 truncate">{node.summary}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-3">
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700/60">
                    {node.sourceType === 'pdf' ? 'PDF' : node.category}
                  </span>
                  <ArrowRight className="w-3 h-3 text-slate-500" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
