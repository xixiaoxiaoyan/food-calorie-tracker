'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { FoodItem } from '@/types';
import { searchFood } from '@/lib/food-search';
import { useAppStore } from '@/store';

interface FoodSearchProps {
  onSelect: (food: FoodItem) => void;
}

export default function FoodSearch({ onSelect }: FoodSearchProps) {
  const apiKey = useAppStore((s) => s.apiKey);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [engine, setEngine] = useState<'database' | 'llm' | null>(null);
  const [showResults, setShowResults] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setShowResults(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); setEngine(null); return; }
    setLoading(true);
    try {
      const res = await searchFood(q.trim(), apiKey || undefined);
      setResults(res.items);
      setEngine(res.engine);
      setShowResults(true);
    } catch { setResults([]); } finally { setLoading(false); }
  }, [apiKey]);

  const handleInput = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(value), apiKey ? 300 : 400);
  };

  const handleSelect = (food: FoodItem) => {
    onSelect(food);
    setQuery('');
    setResults([]);
    setShowResults(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-[16px] h-[16px]" style={{ color: 'var(--ios-gray)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text" value={query} onChange={(e) => handleInput(e.target.value)}
          onFocus={() => results.length > 0 && setShowResults(true)}
          placeholder={apiKey ? '搜任何食物，AI 精准出热量' : '搜索食物（配置AI后更精准）'}
          className="ios-input pl-9 text-[15px]"
          style={{ background: 'rgba(118,118,128,0.12)', borderRadius: 10, padding: '10px 14px 10px 36px' }}
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>

      {/* Results — fixed position dropdown so it doesn't get clipped */}
      {showResults && (
        <div
          className="fixed left-0 right-0 z-[200] bg-white shadow-xl"
          style={{
            top: containerRef.current ? containerRef.current.getBoundingClientRect().bottom + 4 : 'auto',
            maxHeight: '55vh',
            borderRadius: 12,
            margin: '0 16px',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {results.length === 0 && !loading && query.trim() && (
            <div className="px-4 py-5 text-center text-[15px]" style={{ color: 'var(--ios-gray)' }}>
              {apiKey ? 'AI 也没找到，换个说法试试' : '未找到，试试「半碗米饭加两个鸡蛋」'}
            </div>
          )}
          {results.map((food) => (
            <button key={food.id} onClick={() => handleSelect(food)}
              className="w-full ios-list-item text-left ios-press"
              style={{ minHeight: 56 }}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-[15px] truncate">{food.name}</p>
                  <span className="shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded"
                    style={
                      food.source === 'database'
                        ? { color: 'var(--ios-blue)', backgroundColor: 'rgba(0,122,255,0.1)' }
                        : { color: 'var(--ios-purple)', backgroundColor: 'rgba(175,82,222,0.1)' }
                    }>
                    {food.source === 'database' ? '数据库' : 'AI'}
                  </span>
                </div>
                <p className="text-[13px] truncate" style={{ color: 'var(--ios-gray)' }}>{food.servingDescription}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[17px] font-semibold" style={{ color: 'var(--ios-green)' }}>{food.nutrients.calories}</p>
                <p className="text-[10px]" style={{ color: 'var(--ios-gray)' }}>千卡</p>
              </div>
            </button>
          ))}
          {engine && results.length > 0 && (
            <div className="px-4 py-2 text-[11px] text-center" style={{ color: 'var(--ios-gray)', borderTop: '0.5px solid var(--ios-separator)' }}>
              由{engine === 'llm' ? ' AI 大模型' : '本地食物库'}提供
            </div>
          )}
          {!apiKey && (
            <div className="px-4 py-2.5 text-[12px] text-center" style={{ color: 'var(--ios-orange)', borderTop: '0.5px solid var(--ios-separator)' }}>
              去「我的 → AI 搜索」配置 API Key，搜索更精准
            </div>
          )}
        </div>
      )}
    </div>
  );
}
