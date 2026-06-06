import { FoodItem, FoodSearchResult } from '@/types';
import { FOOD_DATABASE, LocalFood, getCategoryDensity } from './food-db';
import { searchWithLLM } from './llm-search';

// ============================================================
// 纯本地双引擎食物搜索 —— 零 API 依赖，科学级准确度
// ============================================================

// --------------- 文本工具 ---------------

function normalize(str: string | undefined): string {
  if (!str) return '';
  return str.toLowerCase().replace(/[\s\-（）() ]/g, '');
}

function bigramSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.85;

  const setA = new Set<string>();
  for (let i = 0; i < a.length - 1; i++) setA.add(a.slice(i, i + 2));
  let overlap = 0;
  const total = a.length - 1 + b.length - 1;
  if (total <= 0) return 0;
  for (let i = 0; i < b.length - 1; i++) {
    if (setA.has(b.slice(i, i + 2))) overlap++;
  }
  return (2 * overlap) / total;
}

function matchScore(query: string, food: LocalFood): number {
  const nq = normalize(query);

  if (normalize(food.name) === nq) return 1.0;
  if (normalize(food.name).includes(nq)) return 0.98;
  if (nq.includes(normalize(food.name))) return 0.95;

  if (food.alias) {
    for (const alias of food.alias) {
      const na = normalize(alias);
      if (na === nq) return 0.97;
      if (na.includes(nq)) return 0.93;
      if (nq.includes(na)) return 0.90;
    }
  }

  if (normalize(food.category).includes(nq)) return 0.55;

  let bestSim = bigramSimilarity(nq, normalize(food.name));
  if (food.alias) {
    for (const alias of food.alias) {
      bestSim = Math.max(bestSim, bigramSimilarity(nq, normalize(alias)));
    }
  }

  return bestSim > 0.35 ? bestSim * 0.85 : 0;
}

// --------------- Engine A: 数据库精准匹配 ---------------

interface ScoredResult { food: LocalFood; score: number }

function searchRawDatabase(query: string): ScoredResult[] {
  return FOOD_DATABASE
    .map((food) => ({ food, score: matchScore(query, food) }))
    .filter(({ score }) => score > 0.3)
    .sort((a, b) => b.score - a.score);
}

function searchEngineA(query: string): FoodItem[] {
  const scored = searchRawDatabase(query);

  const seen = new Set<string>();
  const deduped = scored.filter(({ food }) => {
    const key = `${food.category}-${food.calories}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return deduped.slice(0, 10).map(({ food, score }) => ({
    id: `local-${food.name}-${food.servingGrams}`,
    name: food.name,
    brand: score > 0.9 ? food.category : `${food.category} (相似匹配)`,
    servingSize: food.servingGrams,
    servingDescription: food.servingDesc,
    nutrients: {
      calories: food.calories,
      carbs: food.carbs,
      protein: food.protein,
      fat: food.fat,
    },
    source: 'database' as const,
  }));
}

// --------------- 中文数量解析 ---------------

const CN_NUMS: Record<string, number> = {
  '一': 1, '二': 2, '三': 3, '四': 4, '五': 5,
  '六': 6, '七': 7, '八': 8, '九': 9, '十': 10,
};

function parseChineseNumber(str: string): number {
  if (!str) return 1;
  const num = parseInt(str, 10);
  if (!isNaN(num)) return Math.max(1, num);

  if (str.includes('十')) {
    const parts = str.split('十');
    const tens = parts[0] ? (CN_NUMS[parts[0]] || 1) : 1;
    const ones = parts[1] ? (CN_NUMS[parts[1]] || 0) : 0;
    return tens * 10 + ones;
  }
  return CN_NUMS[str] || 1;
}

function parseSegment(segment: string): { quantity: number; foodQuery: string } {
  const s = segment.trim();
  if (!s) return { quantity: 0, foodQuery: '' };

  // 半碗/半份/半个 等
  const halfMatch = s.match(/^(半)(碗|份|个|盘|杯|块|根|只|条|笼|袋)(.*)/);
  if (halfMatch) return { quantity: 0.5, foodQuery: halfMatch[3].trim() };

  // "两" 作为重量单位（1两≈50g），当作约1份处理
  const liangMatch = s.match(/^([一二三四五六七八九十\d]+)两(.*)/);
  if (liangMatch) {
    const qty = parseChineseNumber(liangMatch[1]);
    return { quantity: qty, foodQuery: liangMatch[2].trim() || '白酒' };
  }

  // 阿拉伯数字 + 量词
  const numMatch = s.match(/^(\d+)\s*(个|只|碗|盘|份|块|杯|片|根|条|把|勺|串|笼|袋|口|双|瓶|罐|盒)?(.*)/);
  if (numMatch && numMatch[1]) {
    const qty = parseInt(numMatch[1], 10);
    const rest = (numMatch[3] || '').trim();
    if (rest) return { quantity: qty, foodQuery: rest };
  }

  // 中文数字 + 量词
  const cnMatch = s.match(/^([一二三四五六七八九十]+)\s*(个|只|碗|盘|份|块|杯|片|根|条|把|勺|串|笼|袋|口|双|瓶|罐|盒)?(.*)/);
  if (cnMatch) {
    const qty = parseChineseNumber(cnMatch[1]);
    const rest = (cnMatch[3] || '').trim();
    if (rest) return { quantity: qty, foodQuery: rest };
  }

  // 纯数字开头
  const bareNum = s.match(/^(\d+)(.{1,})/);
  if (bareNum) return { quantity: parseInt(bareNum[1], 10), foodQuery: bareNum[2].trim() };

  return { quantity: 1, foodQuery: s };
}

// --------------- 基于分类密度的科学估算 ---------------

const DENSITY_TO_SERVING: Record<string, number> = {
  'rice_cooked': 200, 'porridge': 300, 'noodles': 250, 'bread': 60, 'steamed_bun': 100,
  'dumpling': 150, 'fried_dough': 80,
  'chicken_breast': 150, 'chicken_leg': 130, 'pork_lean': 150, 'pork_fatty': 120,
  'pork_ribs': 200, 'beef_lean': 150, 'lamb': 150, 'duck': 120,
  'fish_white': 200, 'fish_fatty': 120, 'shrimp': 100, 'shellfish': 150,
  'crab': 150, 'squid': 120,
  'egg': 50, 'egg_duck': 60, 'quail_egg': 10,
  'veg_leafy': 150, 'veg_crucifer': 150, 'veg_root': 150, 'veg_gourd': 150,
  'veg_nightshade': 150, 'veg_bean': 150, 'veg_mushroom': 100,
  'tofu_firm': 150, 'tofu_soft': 150, 'soy_milk': 300,
  'fruit_sweet': 200, 'fruit_tropical': 150, 'fruit_berry': 100,
  'fruit_melon': 300, 'fruit_fatty': 100,
  'milk_whole': 250, 'milk_skim': 250, 'yogurt': 200, 'yogurt_greek': 150, 'cheese': 30,
  'nuts': 25,
  'soda': 330, 'juice': 250, 'beer': 330, 'wine': 150, 'spirit': 50,
  'tea': 300, 'coffee_black': 350, 'coffee_latte': 350,
  'sauce_oil': 10, 'sauce_soy': 15, 'sauce_chili': 10, 'sauce_sesame': 20, 'sugar': 5,
};

function scientificEstimate(foodName: string): FoodItem | null {
  const density = getCategoryDensity(foodName);
  if (!density) return null;

  // 从密度分类关键词匹配推断份量
  let servingGrams = 100;
  const lower = foodName.toLowerCase();
  for (const [key, grams] of Object.entries(DENSITY_TO_SERVING)) {
    if (density.keywords?.some((kw) => lower.includes(kw))) {
      servingGrams = grams;
      break;
    }
  }

  const ratio = servingGrams / 100;
  return {
    id: `est-${Date.now()}-${foodName}`,
    name: foodName,
    servingSize: servingGrams,
    servingDescription: `约${servingGrams}g (按食物分类均值得出)`,
    nutrients: {
      calories: Math.round(density.calories * ratio),
      carbs: Math.round(density.carbs * ratio * 10) / 10,
      protein: Math.round(density.protein * ratio * 10) / 10,
      fat: Math.round(density.fat * ratio * 10) / 10,
    },
    source: 'llm' as const,
  };
}

// --------------- Engine B: 智能拆句引擎 ---------------

const SPLIT_RE = /[加上配还有跟和与、，,以及再加接着然后]+/g;

function splitComplexQuery(query: string): string[] {
  return query
    .replace(SPLIT_RE, '|')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
}

function searchEngineB(query: string): FoodItem {
  const segments = splitComplexQuery(query);

  let totalCal = 0, totalCarbs = 0, totalProtein = 0, totalFat = 0;
  const parts: string[] = [];

  for (const seg of segments) {
    const { quantity, foodQuery } = parseSegment(seg);
    if (!foodQuery) continue;

    // 查原始数据库拿匹配分数
    const rawResults = searchRawDatabase(foodQuery);
    let item: FoodItem | null = null;

    if (rawResults.length > 0 && rawResults[0].score > 0.6) {
      const best = rawResults[0].food;
      item = {
        id: `local-${best.name}-${best.servingGrams}`,
        name: best.name,
        servingSize: best.servingGrams,
        servingDescription: best.servingDesc,
        nutrients: { calories: best.calories, carbs: best.carbs, protein: best.protein, fat: best.fat },
        source: 'database' as const,
      };
    } else {
      item = scientificEstimate(foodQuery);
    }

    if (item) {
      totalCal += item.nutrients.calories * quantity;
      totalCarbs += item.nutrients.carbs * quantity;
      totalProtein += item.nutrients.protein * quantity;
      totalFat += item.nutrients.fat * quantity;
      parts.push(quantity !== 1 ? `${quantity}×${item.name}` : item.name);
    } else {
      parts.push(quantity !== 1 ? `${quantity}×${foodQuery}(未知)` : `${foodQuery}(未知)`);
    }
  }

  const hasUnknown = parts.some((p) => p.includes('(未知)'));

  return {
    id: `combo-${Date.now()}`,
    name: parts.join(' + '),
    servingSize: 0,
    servingDescription: hasUnknown
      ? `「${query}」— 含未知食材`
      : `「${query}」智能拆分估算`,
    nutrients: {
      calories: Math.round(totalCal),
      carbs: Math.round(totalCarbs * 10) / 10,
      protein: Math.round(totalProtein * 10) / 10,
      fat: Math.round(totalFat * 10) / 10,
    },
    source: 'llm',
  };
}

// --------------- 是否为复杂描述 ---------------

function isComplexQuery(query: string): boolean {
  if (SPLIT_RE.test(query) && query.length > 4) return true;
  if (/[\d一二三四五六七八九十半]+[个只碗盘份块杯片根条笼袋瓶]+/.test(query)) return true;
  return false;
}

// --------------- 主路由 ---------------

export async function searchFood(query: string, apiKey?: string): Promise<FoodSearchResult> {
  const q = query.trim();
  if (!q) return { items: [], engine: 'database', query };

  // If API key is configured, use LLM as primary source
  if (apiKey) {
    const [dbResults, llmResults] = await Promise.all([
      Promise.resolve(searchEngineA(q)),
      searchWithLLM(q, apiKey),
    ]);

    // Prefer LLM results (more precise), but show DB results too
    if (llmResults.length > 0) {
      // Deduplicate: if DB has exact match, skip LLM duplicate
      const dbNames = new Set(dbResults.filter(r => matchScoreFromItem(q, r) > 0.9).map(r => r.name));
      const filteredLLM = llmResults.filter(r => !dbNames.has(r.name));
      return { items: [...filteredLLM, ...dbResults.slice(0, 3)], engine: 'llm', query };
    }

    // LLM failed, return DB results
    if (dbResults.length > 0) return { items: dbResults, engine: 'database', query };

    return { items: [], engine: 'database', query };
  }

  // No API key — pure local search
  if (isComplexQuery(q)) {
    return { items: [searchEngineB(q)], engine: 'llm', query };
  }

  const results = searchEngineA(q);
  if (results.length === 0) {
    return { items: [searchEngineB(q)], engine: 'llm', query };
  }

  return { items: results, engine: 'database', query };
}

// Quick score check from already-mapped FoodItem (lightweight)
function matchScoreFromItem(query: string, item: FoodItem): number {
  const nq = normalize(query);
  const nn = normalize(item.name);
  if (nn === nq) return 1;
  if (nn.includes(nq)) return 0.95;
  return 0;
}
