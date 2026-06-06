import { FoodItem } from '@/types';

const API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';
const MODEL = 'glm-4-flash';

const SYSTEM_PROMPT = `你是一名营养学专家。用户会描述他们吃的食物，你需要给出精准的营养数据。

严格按以下 JSON 格式回复，不要包含任何其他文字或 markdown：
{"items":[{"name":"食物名称","grams":克数,"desc":"份量描述，如 1碗(200g)、1个(50g)、1份(150g)","calories":千卡,"carbs":碳水克数,"protein":蛋白质克数,"fat":脂肪克数}]}

规则：
1. 如果用户搜的是具体食物，返回1-3个常见份量的结果（如：小碗/中碗/大碗，或 1个/2个）
2. 热量和营养素必须是每份的总量，不是每100g
3. 数据必须基于真实营养数据，不能编造
4. 复合食物（如"宫保鸡丁"）按成品菜估算
5. 如果用户描述了数量和组合（如"两个鸡蛋加一碗米饭"），拆分后合并返回一个总条目，再加各单独条目`;

export async function searchWithLLM(query: string, apiKey: string): Promise<FoodItem[]> {
  if (!apiKey.trim()) return [];

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: query },
        ],
        temperature: 0.2,
        max_tokens: 500,
      }),
    });

    if (!res.ok) {
      console.error('LLM API error:', res.status);
      return [];
    }

    const data = await res.json();
    const content: string = data.choices?.[0]?.message?.content || '';

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return [];

    const parsed = JSON.parse(jsonMatch[0]);
    const items = parsed.items || [parsed]; // handle single item or array

    return items.map((item: any, i: number) => ({
      id: `ai-${Date.now()}-${i}`,
      name: item.name || query,
      servingSize: item.grams || 0,
      servingDescription: item.desc || `${item.grams}g`,
      nutrients: {
        calories: Math.round(Number(item.calories) || 0),
        carbs: Math.round(Number(item.carbs) * 10) / 10 || 0,
        protein: Math.round(Number(item.protein) * 10) / 10 || 0,
        fat: Math.round(Number(item.fat) * 10) / 10 || 0,
      },
      source: 'llm' as const,
    }));
  } catch (err) {
    console.error('LLM search failed:', err);
    return [];
  }
}
