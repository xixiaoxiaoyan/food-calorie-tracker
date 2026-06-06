// ============================================================
// 专业级本地食物数据库
// 数据来源：中国食物成分表(第6版)、USDA FoodData Central
// 每条数据单位：每份的热量(kcal) / 碳水(g) / 蛋白质(g) / 脂肪(g)
// ============================================================

import { RAW_FOODS } from './food-raw';

export interface LocalFood {
  name: string;
  alias?: string[];
  category: string;
  servingGrams: number;
  servingDesc: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

// --------------- 按分类的营养密度（每100g），用于科学兜底 ---------------
// 数据来自中国食物成分表 & USDA 标准参考值
export const CATEGORY_DENSITY: Record<string, { calories: number; carbs: number; protein: number; fat: number; keywords: string[] }> = {
  // 主食谷物类
  'rice_cooked':     { calories: 116, carbs: 25.9, protein: 2.6, fat: 0.3,   keywords: ['米饭', '饭', '糯米'] },
  'porridge':        { calories: 46,  carbs: 9.8,  protein: 1.1, fat: 0.3,   keywords: ['粥', '稀饭'] },
  'noodles':         { calories: 110, carbs: 22.0, protein: 3.5, fat: 0.6,   keywords: ['面', '面条', '粉'] },
  'bread':           { calories: 312, carbs: 58.6, protein: 8.3, fat: 5.1,   keywords: ['面包', '吐司', '馒头', '包子皮'] },
  'steamed_bun':     { calories: 221, carbs: 47.0, protein: 7.0, fat: 1.1,   keywords: ['馒头', '花卷', '窝头'] },
  'dumpling':        { calories: 183, carbs: 25.0, protein: 7.5, fat: 6.0,   keywords: ['饺子', '馄饨', '锅贴'] },
  'fried_dough':     { calories: 386, carbs: 51.0, protein: 6.9, fat: 17.6,  keywords: ['油条', '油饼', '麻花'] },
  // 肉类
  'chicken_breast':  { calories: 133, carbs: 0.4,  protein: 23.1, fat: 4.5,  keywords: ['鸡胸', '鸡柳', '鸡里'] },
  'chicken_leg':     { calories: 181, carbs: 0,    protein: 20.3, fat: 10.2, keywords: ['鸡腿', '鸡翅', '整鸡'] },
  'pork_lean':       { calories: 143, carbs: 1.5,  protein: 20.3, fat: 6.2,  keywords: ['瘦猪肉', '里脊', '瘦肉'] },
  'pork_fatty':      { calories: 395, carbs: 2.4,  protein: 13.2, fat: 37.0, keywords: ['五花肉', '肥肉', '红烧肉'] },
  'pork_ribs':       { calories: 278, carbs: 1.7,  protein: 17.4, fat: 22.0, keywords: ['排骨', '肋排'] },
  'beef_lean':       { calories: 125, carbs: 1.2,  protein: 19.9, fat: 4.2,  keywords: ['瘦牛肉', '牛里脊', '牛腱'] },
  'lamb':            { calories: 203, carbs: 0,    protein: 19.0, fat: 14.1, keywords: ['羊肉', '羊排', '羊腿'] },
  'duck':            { calories: 240, carbs: 0.2,  protein: 15.5, fat: 19.7, keywords: ['鸭肉', '鸭腿'] },
  // 海鲜
  'fish_white':      { calories: 104, carbs: 0,    protein: 19.0, fat: 3.2,  keywords: ['鲈鱼', '草鱼', '鲫鱼', '鲤鱼', '鳕鱼', '带鱼', '鱼'] },
  'fish_fatty':      { calories: 139, carbs: 0,    protein: 17.8, fat: 6.8,  keywords: ['三文鱼', '金枪鱼', '秋刀鱼', '沙丁鱼'] },
  'shrimp':          { calories: 87,  carbs: 0.6,  protein: 18.6, fat: 0.8,  keywords: ['虾', '虾仁', '明虾', '基围虾', '大虾'] },
  'shellfish':       { calories: 74,  carbs: 2.6,  protein: 13.9, fat: 1.0,  keywords: ['蛤蜊', '扇贝', '生蚝', '牡蛎', '蛏子', '蚬子'] },
  'crab':            { calories: 95,  carbs: 1.2,  protein: 13.8, fat: 3.5,  keywords: ['螃蟹', '大闸蟹', '梭子蟹'] },
  'squid':           { calories: 75,  carbs: 0.8,  protein: 15.2, fat: 0.8,  keywords: ['鱿鱼', '章鱼', '墨鱼', '乌贼'] },
  // 蛋类
  'egg':             { calories: 144, carbs: 1.5,  protein: 13.3, fat: 8.8,  keywords: ['鸡蛋', '蛋'] },
  'egg_duck':        { calories: 180, carbs: 2.6,  protein: 12.6, fat: 13.0, keywords: ['鸭蛋', '咸鸭蛋'] },
  'quail_egg':       { calories: 160, carbs: 1.4,  protein: 12.0, fat: 11.0, keywords: ['鹌鹑蛋'] },
  // 蔬菜（熟）
  'veg_leafy':       { calories: 24,  carbs: 3.5,  protein: 1.8, fat: 0.4,   keywords: ['青菜', '菠菜', '生菜', '白菜', '油麦菜', '空心菜', '韭菜', '芹菜', '茼蒿'] },
  'veg_crucifer':    { calories: 33,  carbs: 5.0,  protein: 3.0, fat: 0.4,   keywords: ['西兰花', '花菜', '卷心菜', '包菜', '甘蓝'] },
  'veg_root':        { calories: 41,  carbs: 9.0,  protein: 1.2, fat: 0.2,   keywords: ['萝卜', '胡萝卜', '土豆', '山药', '芋头', '红薯'] },
  'veg_gourd':       { calories: 15,  carbs: 3.0,  protein: 0.8, fat: 0.1,   keywords: ['黄瓜', '冬瓜', '丝瓜', '苦瓜', '南瓜', '西葫芦'] },
  'veg_nightshade':  { calories: 22,  carbs: 4.2,  protein: 1.0, fat: 0.2,   keywords: ['番茄', '西红柿', '茄子', '青椒', '辣椒', '柿子椒'] },
  'veg_bean':        { calories: 30,  carbs: 5.0,  protein: 2.5, fat: 0.2,   keywords: ['豆角', '四季豆', '豇豆', '豌豆', '毛豆'] },
  'veg_mushroom':    { calories: 20,  carbs: 3.0,  protein: 2.5, fat: 0.3,   keywords: ['蘑菇', '香菇', '金针菇', '木耳', '平菇', '杏鲍菇'] },
  // 豆制品
  'tofu_firm':       { calories: 81,  carbs: 3.8,  protein: 8.1, fat: 3.7,   keywords: ['豆腐', '老豆腐', '北豆腐'] },
  'tofu_soft':       { calories: 50,  carbs: 2.4,  protein: 5.0, fat: 2.0,   keywords: ['嫩豆腐', '南豆腐', '内酯豆腐'] },
  'soy_milk':        { calories: 31,  carbs: 1.2,  protein: 3.0, fat: 1.6,   keywords: ['豆浆'] },
  // 水果
  'fruit_sweet':     { calories: 53,  carbs: 12.5, protein: 0.5, fat: 0.2,   keywords: ['苹果', '梨', '橙', '橘子', '柚子', '葡萄', '桃'] },
  'fruit_tropical':  { calories: 57,  carbs: 13.0, protein: 1.0, fat: 0.4,   keywords: ['香蕉', '芒果', '菠萝', '木瓜', '猕猴桃', '奇异果'] },
  'fruit_berry':     { calories: 38,  carbs: 8.5,  protein: 0.7, fat: 0.3,   keywords: ['草莓', '蓝莓', '樱桃', '树莓'] },
  'fruit_melon':     { calories: 25,  carbs: 5.8,  protein: 0.5, fat: 0.1,   keywords: ['西瓜', '哈密瓜', '甜瓜', '香瓜'] },
  'fruit_fatty':     { calories: 160, carbs: 6.0,  protein: 2.0, fat: 15.0,  keywords: ['牛油果', '鳄梨', '榴莲', '椰子'] },
  // 奶制品
  'milk_whole':      { calories: 65,  carbs: 5.0,  protein: 3.3, fat: 3.6,   keywords: ['牛奶', '鲜奶', '全脂奶'] },
  'milk_skim':       { calories: 35,  carbs: 5.0,  protein: 3.4, fat: 0.1,   keywords: ['脱脂奶', '低脂奶'] },
  'yogurt':          { calories: 72,  carbs: 10.0, protein: 3.1, fat: 2.0,   keywords: ['酸奶', '酸乳'] },
  'yogurt_greek':    { calories: 97,  carbs: 3.6,  protein: 9.0, fat: 5.0,   keywords: ['希腊酸奶'] },
  'cheese':          { calories: 328, carbs: 3.5,  protein: 20.0, fat: 25.0, keywords: ['奶酪', '芝士', '起司'] },
  // 坚果
  'nuts':            { calories: 607, carbs: 16.7, protein: 20.0, fat: 53.0, keywords: ['坚果', '巴旦木', '核桃', '腰果', '开心果', '花生', '杏仁'] },
  // 饮品
  'soda':            { calories: 43,  carbs: 10.6, protein: 0,   fat: 0,     keywords: ['可乐', '雪碧', '芬达', '汽水'] },
  'juice':           { calories: 45,  carbs: 10.4, protein: 0.5, fat: 0.1,   keywords: ['果汁', '橙汁', '苹果汁'] },
  'beer':            { calories: 32,  carbs: 2.5,  protein: 0.4, fat: 0,     keywords: ['啤酒'] },
  'wine':            { calories: 72,  carbs: 0.7,  protein: 0.1, fat: 0,     keywords: ['红酒', '葡萄酒', '白酒(酒)'] },
  'spirit':          { calories: 297, carbs: 0,    protein: 0,   fat: 0,     keywords: ['白酒', '伏特加', '威士忌', '茅台', '五粮液'] },
  'tea':             { calories: 1,   carbs: 0,    protein: 0,   fat: 0,     keywords: ['绿茶', '红茶', '乌龙茶', '普洱', '花茶'] },
  'coffee_black':    { calories: 2,   carbs: 0,    protein: 0.1, fat: 0,     keywords: ['美式', '黑咖啡', 'espresso'] },
  'coffee_latte':    { calories: 42,  carbs: 3.5,  protein: 2.0, fat: 1.8,   keywords: ['拿铁', '馥芮白', 'flat white'] },
  // 调味品
  'sauce_oil':       { calories: 899, carbs: 0,    protein: 0,   fat: 99.9,  keywords: ['油', '植物油', '花生油', '橄榄油', '菜籽油'] },
  'sauce_soy':       { calories: 53,  carbs: 8.3,  protein: 5.6, fat: 0.1,   keywords: ['酱油', '生抽', '老抽'] },
  'sauce_chili':     { calories: 870, carbs: 3.0,  protein: 1.5, fat: 95.0,  keywords: ['辣椒油', '辣油'] },
  'sauce_sesame':    { calories: 618, carbs: 16.8, protein: 19.2, fat: 52.7, keywords: ['芝麻酱', '麻酱', '花生酱'] },
  'sugar':           { calories: 400, carbs: 99.5, protein: 0,   fat: 0,     keywords: ['白糖', '冰糖', '红糖', '砂糖'] },
};

// 根据食物名称匹配最合适的分类营养密度
export function getCategoryDensity(foodName: string): { calories: number; carbs: number; protein: number; fat: number; keywords?: string[] } | null {
  const lower = foodName.toLowerCase();
  let bestMatch: { calories: number; carbs: number; protein: number; fat: number; keywords?: string[] } | null = null;
  let bestScore = 0;

  for (const [, density] of Object.entries(CATEGORY_DENSITY)) {
    for (const kw of density.keywords) {
      if (lower.includes(kw)) {
        // 越长的关键词匹配越精准
        const score = kw.length;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = { calories: density.calories, carbs: density.carbs, protein: density.protein, fat: density.fat };
        }
      }
    }
  }
  return bestMatch;
}

// --------------- 完整食物数据库 ---------------
export const FOOD_DATABASE: LocalFood[] = [
  // ===== 主食 / 米面 =====
  { name: '白米饭', alias: ['米饭', '白饭'], category: '主食', servingGrams: 200, servingDesc: '1碗 (200g)', calories: 232, carbs: 51.8, protein: 5.2, fat: 0.6 },
  { name: '糙米饭', category: '主食', servingGrams: 200, servingDesc: '1碗 (200g)', calories: 218, carbs: 45, protein: 5.0, fat: 1.0 },
  { name: '炒饭(蛋炒饭)', alias: ['蛋炒饭', '扬州炒饭'], category: '主食', servingGrams: 300, servingDesc: '1份 (300g)', calories: 460, carbs: 55, protein: 12, fat: 19 },
  { name: '白粥', alias: ['粥', '稀饭'], category: '主食', servingGrams: 300, servingDesc: '1碗 (300g)', calories: 138, carbs: 29.4, protein: 3.3, fat: 0.9 },
  { name: '小米粥', category: '主食', servingGrams: 300, servingDesc: '1碗 (300g)', calories: 138, carbs: 28, protein: 3.5, fat: 1.0 },
  { name: '皮蛋瘦肉粥', category: '主食', servingGrams: 350, servingDesc: '1碗 (350g)', calories: 210, carbs: 28, protein: 10, fat: 6 },
  { name: '面条(煮)', alias: ['挂面', '手擀面', '细面'], category: '主食', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 275, carbs: 55, protein: 8.8, fat: 1.5 },
  { name: '炒面', category: '主食', servingGrams: 300, servingDesc: '1份 (300g)', calories: 490, carbs: 58, protein: 12, fat: 21 },
  { name: '拉面(牛肉面)', alias: ['牛肉面', '兰州拉面', '牛肉拉面'], category: '主食', servingGrams: 500, servingDesc: '1大碗 (500g)', calories: 520, carbs: 62, protein: 22, fat: 18 },
  { name: '刀削面', category: '主食', servingGrams: 350, servingDesc: '1份 (350g)', calories: 400, carbs: 58, protein: 12, fat: 12 },
  { name: '担担面', category: '主食', servingGrams: 300, servingDesc: '1份 (300g)', calories: 460, carbs: 48, protein: 14, fat: 23 },
  { name: '炸酱面', category: '主食', servingGrams: 300, servingDesc: '1份 (300g)', calories: 420, carbs: 52, protein: 13, fat: 16 },
  { name: '热干面', category: '主食', servingGrams: 300, servingDesc: '1份 (300g)', calories: 480, carbs: 55, protein: 14, fat: 21 },
  { name: '凉面', alias: ['冷面'], category: '主食', servingGrams: 280, servingDesc: '1份 (280g)', calories: 350, carbs: 50, protein: 8, fat: 12 },
  { name: '意大利面(番茄肉酱)', alias: ['意面', '肉酱意面'], category: '主食', servingGrams: 300, servingDesc: '1盘 (300g)', calories: 420, carbs: 52, protein: 18, fat: 14 },
  { name: '意大利面(奶油培根)', alias: ['培根意面', 'carbonara'], category: '主食', servingGrams: 300, servingDesc: '1盘 (300g)', calories: 520, carbs: 48, protein: 18, fat: 26 },
  { name: '馒头', category: '主食', servingGrams: 100, servingDesc: '1个 (100g)', calories: 221, carbs: 47, protein: 7, fat: 1.1 },
  { name: '花卷', category: '主食', servingGrams: 100, servingDesc: '1个 (100g)', calories: 210, carbs: 44, protein: 6.5, fat: 1.5 },
  { name: '肉包子', alias: ['肉包', '猪肉大葱包'], category: '主食', servingGrams: 100, servingDesc: '1个 (100g)', calories: 227, carbs: 30, protein: 9, fat: 8 },
  { name: '素包子', alias: ['素包', '菜包', '香菇青菜包'], category: '主食', servingGrams: 100, servingDesc: '1个 (100g)', calories: 180, carbs: 32, protein: 5, fat: 4.5 },
  { name: '小笼包', alias: ['小笼', '南翔小笼'], category: '主食', servingGrams: 150, servingDesc: '1笼约8个 (150g)', calories: 330, carbs: 38, protein: 14, fat: 13 },
  { name: '饺子(猪肉)', alias: ['水饺', '饺子'], category: '主食', servingGrams: 200, servingDesc: '约12个 (200g)', calories: 400, carbs: 42, protein: 16, fat: 16 },
  { name: '饺子(韭菜鸡蛋)', category: '主食', servingGrams: 200, servingDesc: '约12个 (200g)', calories: 340, carbs: 42, protein: 12, fat: 12 },
  { name: '锅贴', category: '主食', servingGrams: 180, servingDesc: '8个 (180g)', calories: 400, carbs: 35, protein: 13, fat: 20 },
  { name: '馄饨', alias: ['抄手', '云吞'], category: '主食', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 280, carbs: 32, protein: 13, fat: 10 },
  { name: '烧麦', alias: ['烧卖'], category: '主食', servingGrams: 120, servingDesc: '4个 (120g)', calories: 280, carbs: 28, protein: 10, fat: 14 },
  { name: '烧饼', alias: ['芝麻烧饼'], category: '主食', servingGrams: 80, servingDesc: '1个 (80g)', calories: 235, carbs: 38, protein: 7, fat: 7 },
  { name: '油条', category: '主食', servingGrams: 80, servingDesc: '1根 (80g)', calories: 309, carbs: 40.8, protein: 5.5, fat: 14.1 },
  { name: '煎饼果子', alias: ['煎饼'], category: '主食', servingGrams: 220, servingDesc: '1套 (220g)', calories: 390, carbs: 48, protein: 13, fat: 15 },
  { name: '手抓饼', category: '主食', servingGrams: 120, servingDesc: '1份 (120g)', calories: 345, carbs: 38, protein: 8, fat: 17 },
  { name: '吐司面包', alias: ['面包', '全麦面包', '白面包'], category: '主食', servingGrams: 60, servingDesc: '2片 (60g)', calories: 158, carbs: 29, protein: 5.2, fat: 2.2 },
  { name: '法棍', category: '主食', servingGrams: 80, servingDesc: '1段 (80g)', calories: 200, carbs: 38, protein: 6.5, fat: 1.5 },
  { name: '披萨(玛格丽特)', alias: ['比萨'], category: '主食', servingGrams: 200, servingDesc: '2大块 (200g)', calories: 500, carbs: 52, protein: 22, fat: 20 },
  { name: '披萨(肉食爱好者)', category: '主食', servingGrams: 200, servingDesc: '2大块 (200g)', calories: 600, carbs: 48, protein: 26, fat: 30 },
  { name: '汉堡(牛肉)', alias: ['汉堡', '汉堡包'], category: '主食', servingGrams: 220, servingDesc: '1个 (220g)', calories: 540, carbs: 40, protein: 28, fat: 28 },
  { name: '三明治(火腿芝士)', alias: ['三明治'], category: '主食', servingGrams: 180, servingDesc: '1个 (180g)', calories: 360, carbs: 35, protein: 18, fat: 15 },
  { name: '年糕', alias: ['炒年糕'], category: '主食', servingGrams: 150, servingDesc: '1份 (150g)', calories: 220, carbs: 48, protein: 4, fat: 0.8 },
  { name: '糯米鸡', category: '主食', servingGrams: 200, servingDesc: '1个 (200g)', calories: 380, carbs: 52, protein: 14, fat: 12 },
  { name: '粽子(肉粽)', alias: ['肉粽', '粽子'], category: '主食', servingGrams: 200, servingDesc: '1个 (200g)', calories: 400, carbs: 50, protein: 12, fat: 15 },
  { name: '汤圆', alias: ['元宵'], category: '主食', servingGrams: 100, servingDesc: '4个 (100g)', calories: 240, carbs: 40, protein: 4, fat: 8 },

  // ===== 鸡肉 =====
  { name: '鸡胸肉(水煮)', alias: ['鸡胸', '水煮鸡胸'], category: '肉类', servingGrams: 150, servingDesc: '1块 (150g)', calories: 200, carbs: 0.6, protein: 34.7, fat: 6.8 },
  { name: '鸡胸肉(煎)', alias: ['煎鸡胸'], category: '肉类', servingGrams: 150, servingDesc: '1块 (150g)', calories: 250, carbs: 1, protein: 34, fat: 12 },
  { name: '鸡腿(烤)', alias: ['烤鸡腿'], category: '肉类', servingGrams: 130, servingDesc: '1只 (130g)', calories: 235, carbs: 0, protein: 26, fat: 13.3 },
  { name: '鸡翅(烤)', alias: ['烤鸡翅', '鸡翅'], category: '肉类', servingGrams: 100, servingDesc: '3只 (100g)', calories: 200, carbs: 0, protein: 18, fat: 14 },
  { name: '白切鸡', alias: ['白斩鸡'], category: '肉类', servingGrams: 150, servingDesc: '1份 (150g)', calories: 230, carbs: 0, protein: 25, fat: 14 },
  { name: '宫保鸡丁', category: '肉类', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 320, carbs: 14, protein: 26, fat: 18 },
  { name: '辣子鸡', category: '肉类', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 380, carbs: 10, protein: 24, fat: 28 },
  { name: '口水鸡', category: '肉类', servingGrams: 180, servingDesc: '1份 (180g)', calories: 300, carbs: 5, protein: 26, fat: 20 },
  { name: '炸鸡(裹粉)', alias: ['炸鸡腿', '炸鸡翅'], category: '肉类', servingGrams: 150, servingDesc: '1份 (150g)', calories: 420, carbs: 18, protein: 24, fat: 30 },
  { name: '大盘鸡', category: '肉类', servingGrams: 300, servingDesc: '1份 (300g)', calories: 420, carbs: 20, protein: 30, fat: 24 },

  // ===== 猪肉 =====
  { name: '红烧肉', category: '肉类', servingGrams: 150, servingDesc: '1份 (150g)', calories: 490, carbs: 8, protein: 17, fat: 43 },
  { name: '糖醋排骨', alias: ['排骨', '排骨'], category: '肉类', servingGrams: 200, servingDesc: '1份 (200g)', calories: 440, carbs: 22, protein: 22, fat: 28 },
  { name: '猪排(炸)', alias: ['炸猪排', '炸排'], category: '肉类', servingGrams: 150, servingDesc: '1块 (150g)', calories: 380, carbs: 15, protein: 24, fat: 24 },
  { name: '东坡肉', category: '肉类', servingGrams: 120, servingDesc: '1块 (120g)', calories: 410, carbs: 5, protein: 15, fat: 38 },
  { name: '回锅肉', category: '肉类', servingGrams: 180, servingDesc: '1盘 (180g)', calories: 395, carbs: 10, protein: 18, fat: 32 },
  { name: '鱼香肉丝', category: '肉类', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 320, carbs: 14, protein: 20, fat: 20 },
  { name: '京酱肉丝', category: '肉类', servingGrams: 180, servingDesc: '1盘 (180g)', calories: 300, carbs: 10, protein: 22, fat: 19 },
  { name: '锅包肉', category: '肉类', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 420, carbs: 28, protein: 18, fat: 25 },
  { name: '猪肉白菜饺子馅', alias: ['猪肉馅'], category: '肉类', servingGrams: 100, servingDesc: '1份 (100g)', calories: 250, carbs: 5, protein: 14, fat: 20 },
  { name: '猪肝(炒)', alias: ['爆炒猪肝'], category: '肉类', servingGrams: 120, servingDesc: '1份 (120g)', calories: 160, carbs: 5, protein: 22, fat: 5 },
  { name: '猪肚', alias: ['卤猪肚'], category: '肉类', servingGrams: 100, servingDesc: '1份 (100g)', calories: 110, carbs: 2, protein: 16, fat: 4.5 },
  { name: '香肠', alias: ['火腿肠', '腊肠', '台湾香肠'], category: '肉类', servingGrams: 60, servingDesc: '1根 (60g)', calories: 180, carbs: 3, protein: 8, fat: 15 },
  { name: '培根', alias: ['bacon'], category: '肉类', servingGrams: 30, servingDesc: '2片 (30g)', calories: 130, carbs: 0.5, protein: 7, fat: 10 },

  // ===== 牛肉 =====
  { name: '牛排(煎)', alias: ['西冷牛排', '菲力牛排', '牛排'], category: '肉类', servingGrams: 200, servingDesc: '1块 (200g)', calories: 400, carbs: 0, protein: 40, fat: 24 },
  { name: '酱牛肉', alias: ['卤牛肉'], category: '肉类', servingGrams: 100, servingDesc: '1份 (100g)', calories: 180, carbs: 6, protein: 30, fat: 5 },
  { name: '牛肉(炒)', alias: ['炒牛肉', '青椒牛肉'], category: '肉类', servingGrams: 150, servingDesc: '1份 (150g)', calories: 250, carbs: 5, protein: 30, fat: 13 },
  { name: '水煮牛肉', category: '肉类', servingGrams: 250, servingDesc: '1份 (250g)', calories: 350, carbs: 8, protein: 28, fat: 22 },
  { name: '牛肉干', category: '零食', servingGrams: 50, servingDesc: '1小袋 (50g)', calories: 175, carbs: 10, protein: 22, fat: 5 },
  { name: '牛肉火锅片', alias: ['肥牛卷', '火锅牛肉'], category: '火锅', servingGrams: 100, servingDesc: '1盘 (100g)', calories: 200, carbs: 0, protein: 18, fat: 14 },

  // ===== 羊肉 =====
  { name: '羊肉串', alias: ['烤羊肉', '羊肉串'], category: '肉类', servingGrams: 100, servingDesc: '5串 (100g)', calories: 250, carbs: 3, protein: 20, fat: 18 },
  { name: '烤羊排', category: '肉类', servingGrams: 200, servingDesc: '1份 (200g)', calories: 420, carbs: 2, protein: 28, fat: 32 },
  { name: '涮羊肉', alias: ['羊肉卷', '火锅羊肉'], category: '火锅', servingGrams: 100, servingDesc: '1盘 (100g)', calories: 210, carbs: 0, protein: 18, fat: 15 },
  { name: '羊肉泡馍', category: '主食', servingGrams: 400, servingDesc: '1碗 (400g)', calories: 480, carbs: 50, protein: 24, fat: 18 },

  // ===== 鸭肉 =====
  { name: '北京烤鸭', alias: ['烤鸭', '烤鸭肉'], category: '肉类', servingGrams: 120, servingDesc: '1份 (120g)', calories: 310, carbs: 2, protein: 20, fat: 24 },
  { name: '盐水鸭', category: '肉类', servingGrams: 120, servingDesc: '1份 (120g)', calories: 260, carbs: 1, protein: 22, fat: 18 },

  // ===== 鱼虾海鲜 =====
  { name: '三文鱼刺身', alias: ['三文鱼', 'salmon刺身'], category: '海鲜', servingGrams: 80, servingDesc: '5片 (80g)', calories: 144, carbs: 0, protein: 17.8, fat: 8 },
  { name: '三文鱼(煎)', category: '海鲜', servingGrams: 120, servingDesc: '1块 (120g)', calories: 240, carbs: 0, protein: 22, fat: 15 },
  { name: '清蒸鲈鱼', alias: ['清蒸鱼', '蒸鱼', '鲈鱼'], category: '海鲜', servingGrams: 200, servingDesc: '1条 (200g)', calories: 208, carbs: 2, protein: 38, fat: 6 },
  { name: '红烧鱼', alias: ['红烧鲤鱼', '红烧鲫鱼'], category: '海鲜', servingGrams: 200, servingDesc: '1份 (200g)', calories: 260, carbs: 8, protein: 30, fat: 12 },
  { name: '烤鱼', alias: ['万州烤鱼', '纸包鱼'], category: '海鲜', servingGrams: 300, servingDesc: '1份 (300g)', calories: 420, carbs: 12, protein: 35, fat: 25 },
  { name: '水煮鱼', alias: ['酸菜鱼', '水煮鱼片'], category: '海鲜', servingGrams: 300, servingDesc: '1份 (300g)', calories: 350, carbs: 8, protein: 32, fat: 20 },
  { name: '带鱼(红烧)', alias: ['带鱼'], category: '海鲜', servingGrams: 150, servingDesc: '1份 (150g)', calories: 200, carbs: 5, protein: 20, fat: 11 },
  { name: '白灼虾', alias: ['虾', '白虾', '基围虾', '明虾', '大虾', '白灼大虾'], category: '海鲜', servingGrams: 100, servingDesc: '6只 (100g)', calories: 87, carbs: 0.6, protein: 18.6, fat: 0.8 },
  { name: '油焖大虾', category: '海鲜', servingGrams: 150, servingDesc: '1份 (150g)', calories: 220, carbs: 5, protein: 24, fat: 11 },
  { name: '炸虾天妇罗', alias: ['天妇罗虾'], category: '海鲜', servingGrams: 100, servingDesc: '4只 (100g)', calories: 200, carbs: 15, protein: 14, fat: 10 },
  { name: '虾仁(炒)', alias: ['炒虾仁', '清炒虾仁'], category: '海鲜', servingGrams: 100, servingDesc: '1份 (100g)', calories: 100, carbs: 2, protein: 18, fat: 2 },
  { name: '鱿鱼(炒)', alias: ['铁板鱿鱼', '炒鱿鱼'], category: '海鲜', servingGrams: 120, servingDesc: '1份 (120g)', calories: 100, carbs: 3, protein: 18, fat: 1.5 },
  { name: '大闸蟹(清蒸)', alias: ['螃蟹', '大闸蟹', '清蒸蟹'], category: '海鲜', servingGrams: 150, servingDesc: '1只 (150g)', calories: 130, carbs: 2, protein: 18, fat: 5 },
  { name: '蒜蓉粉丝蒸扇贝', alias: ['扇贝', '烤扇贝'], category: '海鲜', servingGrams: 100, servingDesc: '3个 (100g)', calories: 110, carbs: 10, protein: 10, fat: 3 },
  { name: '蛤蜊(炒)', alias: ['花蛤', '炒花蛤'], category: '海鲜', servingGrams: 150, servingDesc: '1盘 (150g)', calories: 120, carbs: 4, protein: 18, fat: 2 },
  { name: '生蚝(烤)', alias: ['牡蛎', '烤生蚝'], category: '海鲜', servingGrams: 100, servingDesc: '4只 (100g)', calories: 80, carbs: 3, protein: 10, fat: 2 },
  { name: '鱼丸', alias: ['火锅丸子', '丸子'], category: '火锅', servingGrams: 80, servingDesc: '5个 (80g)', calories: 120, carbs: 10, protein: 8, fat: 5 },
  { name: '虾滑', category: '火锅', servingGrams: 80, servingDesc: '1份 (80g)', calories: 75, carbs: 3, protein: 14, fat: 1.5 },

  // ===== 蔬菜 =====
  { name: '炒青菜', alias: ['青菜', '炒白菜', '炒油麦菜', '炒菠菜', '蒜蓉菜心'], category: '蔬菜', servingGrams: 150, servingDesc: '1盘 (150g)', calories: 85, carbs: 5, protein: 3, fat: 5.5 },
  { name: '凉拌黄瓜', alias: ['黄瓜', '拍黄瓜'], category: '蔬菜', servingGrams: 150, servingDesc: '1盘 (150g)', calories: 45, carbs: 5, protein: 1.5, fat: 2 },
  { name: '番茄炒蛋', alias: ['西红柿炒蛋', '西红柿鸡蛋'], category: '蔬菜', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 180, carbs: 10, protein: 10, fat: 12 },
  { name: '麻婆豆腐', category: '蔬菜', servingGrams: 200, servingDesc: '1份 (200g)', calories: 200, carbs: 8, protein: 14, fat: 13 },
  { name: '红烧茄子', alias: ['茄子', '油焖茄子'], category: '蔬菜', servingGrams: 180, servingDesc: '1盘 (180g)', calories: 165, carbs: 12, protein: 3, fat: 11 },
  { name: '酸辣土豆丝', alias: ['土豆丝', '炒土豆丝'], category: '蔬菜', servingGrams: 180, servingDesc: '1盘 (180g)', calories: 165, carbs: 28, protein: 4, fat: 5 },
  { name: '干煸四季豆', alias: ['四季豆'], category: '蔬菜', servingGrams: 150, servingDesc: '1盘 (150g)', calories: 145, carbs: 10, protein: 4, fat: 9 },
  { name: '蒜蓉西兰花', alias: ['西兰花', '白灼西兰花'], category: '蔬菜', servingGrams: 150, servingDesc: '1盘 (150g)', calories: 80, carbs: 8, protein: 5, fat: 3 },
  { name: '地三鲜', category: '蔬菜', servingGrams: 250, servingDesc: '1盘 (250g)', calories: 285, carbs: 25, protein: 6, fat: 18 },
  { name: '蒜蓉金针菇', alias: ['金针菇'], category: '蔬菜', servingGrams: 120, servingDesc: '1盘 (120g)', calories: 55, carbs: 6, protein: 3, fat: 2 },
  { name: '清炒莴笋', alias: ['莴笋', '炒莴笋'], category: '蔬菜', servingGrams: 150, servingDesc: '1盘 (150g)', calories: 60, carbs: 5, protein: 2, fat: 3 },
  { name: '木耳(炒)', alias: ['炒木耳', '凉拌木耳'], category: '蔬菜', servingGrams: 100, servingDesc: '1盘 (100g)', calories: 40, carbs: 5, protein: 2, fat: 1 },
  { name: '虎皮青椒', alias: ['青椒', '煎辣椒'], category: '蔬菜', servingGrams: 120, servingDesc: '1盘 (120g)', calories: 80, carbs: 5, protein: 2, fat: 5 },
  { name: '蔬菜沙拉(无酱)', alias: ['沙拉', '蔬菜沙拉'], category: '蔬菜', servingGrams: 200, servingDesc: '1份 (200g)', calories: 50, carbs: 8, protein: 3, fat: 0.5 },
  { name: '蔬菜沙拉(加酱)', category: '蔬菜', servingGrams: 200, servingDesc: '1份含酱 (200g)', calories: 150, carbs: 10, protein: 3, fat: 10 },
  { name: '毛豆(水煮)', alias: ['盐水毛豆'], category: '蔬菜', servingGrams: 100, servingDesc: '1份 (100g)', calories: 120, carbs: 10, protein: 11, fat: 5 },
  { name: '莲藕(炒)', alias: ['炒藕片'], category: '蔬菜', servingGrams: 150, servingDesc: '1盘 (150g)', calories: 110, carbs: 18, protein: 3, fat: 2.5 },
  { name: '清炒山药', alias: ['山药'], category: '蔬菜', servingGrams: 150, servingDesc: '1盘 (150g)', calories: 95, carbs: 17, protein: 2.5, fat: 1 },
  { name: '蒸红薯', alias: ['红薯', '地瓜', '烤红薯'], category: '主食', servingGrams: 200, servingDesc: '1个 (200g)', calories: 170, carbs: 38, protein: 2.5, fat: 0.3 },
  { name: '蒸玉米', alias: ['玉米', '煮玉米'], category: '主食', servingGrams: 200, servingDesc: '1根 (200g)', calories: 170, carbs: 36, protein: 4, fat: 1.5 },
  { name: '涮菜(火锅素菜)', alias: ['火锅涮菜'], category: '蔬菜', servingGrams: 100, servingDesc: '1份 (100g)', calories: 25, carbs: 4, protein: 1.5, fat: 0.5 },

  // ===== 蛋类 =====
  { name: '煮鸡蛋', alias: ['鸡蛋', '白煮蛋', '水煮蛋', '煮蛋'], category: '蛋类', servingGrams: 50, servingDesc: '1个 (50g)', calories: 72, carbs: 0.5, protein: 6.3, fat: 5 },
  { name: '煎蛋', alias: ['荷包蛋', '太阳蛋', '煎鸡蛋'], category: '蛋类', servingGrams: 60, servingDesc: '1个 (60g)', calories: 115, carbs: 0.5, protein: 6.5, fat: 9.5 },
  { name: '炒鸡蛋', alias: ['炒蛋'], category: '蛋类', servingGrams: 80, servingDesc: '2个 (80g)', calories: 135, carbs: 1, protein: 9.5, fat: 10 },
  { name: '茶叶蛋', category: '蛋类', servingGrams: 50, servingDesc: '1个 (50g)', calories: 78, carbs: 1, protein: 6.3, fat: 5.2 },
  { name: '鹌鹑蛋(煮)', alias: ['鹌鹑蛋'], category: '蛋类', servingGrams: 10, servingDesc: '1个 (10g)', calories: 16, carbs: 0.1, protein: 1.2, fat: 1.1 },
  { name: '皮蛋', alias: ['松花蛋'], category: '蛋类', servingGrams: 50, servingDesc: '1个 (50g)', calories: 70, carbs: 1.5, protein: 6.5, fat: 4 },
  { name: '咸鸭蛋', category: '蛋类', servingGrams: 60, servingDesc: '1个 (60g)', calories: 110, carbs: 2, protein: 7, fat: 8.5 },
  { name: '蒸蛋羹', alias: ['鸡蛋羹', '水蒸蛋'], category: '蛋类', servingGrams: 120, servingDesc: '1碗 (120g)', calories: 85, carbs: 1, protein: 7, fat: 5.5 },

  // ===== 豆制品 =====
  { name: '豆腐(老)', alias: ['老豆腐', '北豆腐'], category: '豆制品', servingGrams: 150, servingDesc: '1块 (150g)', calories: 122, carbs: 5.7, protein: 12.2, fat: 5.6 },
  { name: '豆腐(嫩)', alias: ['嫩豆腐', '南豆腐', '内酯豆腐'], category: '豆制品', servingGrams: 150, servingDesc: '1块 (150g)', calories: 75, carbs: 3.6, protein: 7.5, fat: 3.0 },
  { name: '豆浆(无糖)', alias: ['豆浆'], category: '豆制品', servingGrams: 300, servingDesc: '1杯 (300ml)', calories: 45, carbs: 1.5, protein: 5.4, fat: 1.8 },
  { name: '豆腐脑', category: '豆制品', servingGrams: 300, servingDesc: '1碗 (300g)', calories: 45, carbs: 2, protein: 5, fat: 1.5 },
  { name: '腐竹', category: '豆制品', servingGrams: 50, servingDesc: '1份干 (50g)', calories: 230, carbs: 12, protein: 22, fat: 10 },
  { name: '臭豆腐(炸)', alias: ['臭豆腐'], category: '豆制品', servingGrams: 100, servingDesc: '5块 (100g)', calories: 185, carbs: 8, protein: 12, fat: 12 },
  { name: '豆腐干', alias: ['豆干', '香干'], category: '豆制品', servingGrams: 50, servingDesc: '2片 (50g)', calories: 70, carbs: 4, protein: 8, fat: 3 },
  { name: '豆皮', alias: ['千张', '百叶'], category: '豆制品', servingGrams: 50, servingDesc: '1份 (50g)', calories: 82, carbs: 3, protein: 10, fat: 3.5 },
  { name: '冻豆腐', category: '火锅', servingGrams: 80, servingDesc: '1份 (80g)', calories: 65, carbs: 2, protein: 7.5, fat: 3.5 },

  // ===== 汤类 =====
  { name: '番茄蛋汤', alias: ['西红柿蛋汤'], category: '汤类', servingGrams: 300, servingDesc: '1碗 (300ml)', calories: 80, carbs: 6, protein: 5, fat: 4 },
  { name: '紫菜蛋花汤', category: '汤类', servingGrams: 300, servingDesc: '1碗 (300ml)', calories: 60, carbs: 4, protein: 4, fat: 3 },
  { name: '排骨汤', alias: ['排骨莲藕汤', '排骨玉米汤'], category: '汤类', servingGrams: 300, servingDesc: '1碗 (300ml)', calories: 185, carbs: 5, protein: 12, fat: 13 },
  { name: '鸡汤', alias: ['老母鸡汤', '炖鸡汤'], category: '汤类', servingGrams: 300, servingDesc: '1碗 (300ml)', calories: 155, carbs: 2, protein: 10, fat: 12 },
  { name: '酸辣汤', category: '汤类', servingGrams: 300, servingDesc: '1碗 (300ml)', calories: 90, carbs: 8, protein: 5, fat: 4 },
  { name: '味噌汤', category: '汤类', servingGrams: 200, servingDesc: '1碗 (200ml)', calories: 50, carbs: 5, protein: 3, fat: 2 },
  { name: '罗宋汤', category: '汤类', servingGrams: 300, servingDesc: '1碗 (300ml)', calories: 130, carbs: 10, protein: 8, fat: 7 },
  { name: '冬瓜排骨汤', category: '汤类', servingGrams: 300, servingDesc: '1碗 (300ml)', calories: 100, carbs: 5, protein: 8, fat: 6 },
  { name: '鸭血粉丝汤', category: '汤类', servingGrams: 400, servingDesc: '1碗 (400g)', calories: 260, carbs: 35, protein: 14, fat: 7 },
  { name: '胡辣汤', category: '汤类', servingGrams: 350, servingDesc: '1碗 (350ml)', calories: 150, carbs: 18, protein: 6, fat: 6 },

  // ===== 水果 =====
  { name: '苹果', category: '水果', servingGrams: 200, servingDesc: '1个 (200g)', calories: 95, carbs: 22.3, protein: 0.5, fat: 0.3 },
  { name: '香蕉', category: '水果', servingGrams: 120, servingDesc: '1根 (120g)', calories: 105, carbs: 27, protein: 1.3, fat: 0.4 },
  { name: '橙子', alias: ['脐橙', '甜橙'], category: '水果', servingGrams: 200, servingDesc: '1个 (200g)', calories: 82, carbs: 19.6, protein: 1.5, fat: 0.2 },
  { name: '葡萄', alias: ['巨峰葡萄'], category: '水果', servingGrams: 150, servingDesc: '1份 (150g)', calories: 80, carbs: 19.2, protein: 0.8, fat: 0.3 },
  { name: '西瓜', category: '水果', servingGrams: 300, servingDesc: '2大片 (300g)', calories: 78, carbs: 18, protein: 1.5, fat: 0.2 },
  { name: '草莓', category: '水果', servingGrams: 150, servingDesc: '8-10颗 (150g)', calories: 48, carbs: 11.3, protein: 1, fat: 0.3 },
  { name: '蓝莓', category: '水果', servingGrams: 100, servingDesc: '1盒小 (100g)', calories: 57, carbs: 14.5, protein: 0.7, fat: 0.3 },
  { name: '芒果', category: '水果', servingGrams: 200, servingDesc: '1个 (200g)', calories: 100, carbs: 25, protein: 1.5, fat: 0.6 },
  { name: '桃子', alias: ['水蜜桃'], category: '水果', servingGrams: 200, servingDesc: '1个 (200g)', calories: 72, carbs: 17.2, protein: 1.2, fat: 0.3 },
  { name: '梨', alias: ['雪梨', '鸭梨'], category: '水果', servingGrams: 200, servingDesc: '1个 (200g)', calories: 88, carbs: 21.4, protein: 0.6, fat: 0.3 },
  { name: '猕猴桃', alias: ['奇异果'], category: '水果', servingGrams: 100, servingDesc: '1个 (100g)', calories: 56, carbs: 13.5, protein: 1.0, fat: 0.5 },
  { name: '樱桃', category: '水果', servingGrams: 100, servingDesc: '1份 (100g)', calories: 46, carbs: 10.2, protein: 1.1, fat: 0.2 },
  { name: '榴莲', category: '水果', servingGrams: 100, servingDesc: '1小块 (100g)', calories: 147, carbs: 27.1, protein: 2.5, fat: 3.3 },
  { name: '牛油果', alias: ['鳄梨', 'avocado'], category: '水果', servingGrams: 100, servingDesc: '半个 (100g)', calories: 160, carbs: 6.0, protein: 2.0, fat: 14.7 },
  { name: '菠萝', category: '水果', servingGrams: 150, servingDesc: '4片 (150g)', calories: 65, carbs: 15.4, protein: 0.7, fat: 0.2 },
  { name: '荔枝', category: '水果', servingGrams: 100, servingDesc: '8颗 (100g)', calories: 70, carbs: 16.6, protein: 0.8, fat: 0.2 },
  { name: '龙眼', alias: ['桂圆'], category: '水果', servingGrams: 100, servingDesc: '10颗 (100g)', calories: 72, carbs: 16.5, protein: 1.2, fat: 0.1 },
  { name: '圣女果', alias: ['小番茄', '千禧果'], category: '水果', servingGrams: 150, servingDesc: '10颗 (150g)', calories: 30, carbs: 6.5, protein: 1.2, fat: 0.2 },
  { name: '哈密瓜', category: '水果', servingGrams: 200, servingDesc: '2片 (200g)', calories: 68, carbs: 15.4, protein: 1.0, fat: 0.2 },
  { name: '山竹', category: '水果', servingGrams: 100, servingDesc: '4个 (100g)', calories: 69, carbs: 17.0, protein: 0.4, fat: 0.6 },

  // ===== 奶制品 =====
  { name: '全脂牛奶', alias: ['牛奶', '鲜奶'], category: '奶制品', servingGrams: 250, servingDesc: '1杯 (250ml)', calories: 162, carbs: 12.5, protein: 8.3, fat: 9 },
  { name: '脱脂牛奶', alias: ['低脂牛奶', '脱脂奶'], category: '奶制品', servingGrams: 250, servingDesc: '1杯 (250ml)', calories: 88, carbs: 12.5, protein: 8.5, fat: 0.3 },
  { name: '原味酸奶', alias: ['酸奶'], category: '奶制品', servingGrams: 200, servingDesc: '1杯 (200g)', calories: 144, carbs: 17.6, protein: 6.2, fat: 4.8 },
  { name: '希腊酸奶(原味)', alias: ['希腊酸奶'], category: '奶制品', servingGrams: 150, servingDesc: '1杯 (150g)', calories: 146, carbs: 5.4, protein: 15, fat: 7.5 },
  { name: '奶酪', alias: ['芝士', 'cheese', '起司'], category: '奶制品', servingGrams: 30, servingDesc: '1-2片 (30g)', calories: 98, carbs: 1.1, protein: 6, fat: 7.5 },
  { name: '奶油', alias: ['淡奶油', '鲜奶油'], category: '奶制品', servingGrams: 30, servingDesc: '1勺 (30g)', calories: 100, carbs: 1, protein: 0.6, fat: 10.5 },
  { name: '黄油', alias: ['butter'], category: '奶制品', servingGrams: 10, servingDesc: '1小块 (10g)', calories: 72, carbs: 0, protein: 0.1, fat: 8.1 },

  // ===== 饮品 =====
  { name: '美式咖啡', alias: ['黑咖啡', 'americano', '咖啡'], category: '饮品', servingGrams: 350, servingDesc: '1杯 (350ml)', calories: 10, carbs: 0, protein: 0.5, fat: 0 },
  { name: '拿铁', alias: ['café latte', 'latte'], category: '饮品', servingGrams: 350, servingDesc: '1杯 (350ml)', calories: 150, carbs: 12, protein: 8, fat: 6 },
  { name: '卡布奇诺', category: '饮品', servingGrams: 350, servingDesc: '1杯 (350ml)', calories: 120, carbs: 10, protein: 6, fat: 5 },
  { name: '摩卡', category: '饮品', servingGrams: 350, servingDesc: '1杯 (350ml)', calories: 260, carbs: 30, protein: 8, fat: 12 },
  { name: '焦糖玛奇朵', category: '饮品', servingGrams: 350, servingDesc: '1杯 (350ml)', calories: 280, carbs: 35, protein: 7, fat: 13 },
  { name: '珍珠奶茶', alias: ['奶茶', '波霸奶茶'], category: '饮品', servingGrams: 500, servingDesc: '1大杯 (500ml)', calories: 360, carbs: 52, protein: 4, fat: 12 },
  { name: '柠檬茶', alias: ['冰红茶'], category: '饮品', servingGrams: 350, servingDesc: '1杯 (350ml)', calories: 120, carbs: 30, protein: 0, fat: 0 },
  { name: '可乐', alias: ['可口可乐', '百事可乐'], category: '饮品', servingGrams: 330, servingDesc: '1罐 (330ml)', calories: 140, carbs: 35, protein: 0, fat: 0 },
  { name: '雪碧', alias: ['七喜'], category: '饮品', servingGrams: 330, servingDesc: '1罐 (330ml)', calories: 130, carbs: 32, protein: 0, fat: 0 },
  { name: '橙汁(鲜榨)', alias: ['鲜榨橙汁'], category: '饮品', servingGrams: 250, servingDesc: '1杯 (250ml)', calories: 112, carbs: 26, protein: 1.5, fat: 0.3 },
  { name: '绿茶(无糖)', alias: ['乌龙茶', '红茶', '茉莉花茶'], category: '饮品', servingGrams: 300, servingDesc: '1杯 (300ml)', calories: 2, carbs: 0, protein: 0, fat: 0 },
  { name: '啤酒', alias: ['精酿啤酒'], category: '饮品', servingGrams: 330, servingDesc: '1罐 (330ml)', calories: 130, carbs: 10, protein: 1, fat: 0 },
  { name: '红酒', alias: ['葡萄酒'], category: '饮品', servingGrams: 150, servingDesc: '1杯 (150ml)', calories: 120, carbs: 3.6, protein: 0.1, fat: 0 },
  { name: '白酒(53度)', alias: ['茅台', '五粮液', '二锅头'], category: '饮品', servingGrams: 50, servingDesc: '1两 (50ml)', calories: 149, carbs: 0, protein: 0, fat: 0 },
  { name: '椰汁', alias: ['椰子汁', '椰树椰汁'], category: '饮品', servingGrams: 250, servingDesc: '1罐 (250ml)', calories: 115, carbs: 12, protein: 1.5, fat: 5.5 },
  { name: '豆奶', alias: ['豆奶', '维他奶'], category: '饮品', servingGrams: 250, servingDesc: '1盒 (250ml)', calories: 80, carbs: 8, protein: 3, fat: 3.5 },
  { name: '运动饮料', alias: ['佳得乐', '宝矿力', '脉动'], category: '饮品', servingGrams: 500, servingDesc: '1瓶 (500ml)', calories: 125, carbs: 31, protein: 0, fat: 0 },

  // ===== 零食 =====
  { name: '薯片', alias: ['potato chips', '乐事'], category: '零食', servingGrams: 50, servingDesc: '1小包 (50g)', calories: 270, carbs: 25, protein: 3, fat: 17 },
  { name: '混合坚果', alias: ['每日坚果', '坚果', '巴旦木', '核桃', '腰果', '开心果'], category: '零食', servingGrams: 25, servingDesc: '1小袋 (25g)', calories: 150, carbs: 5, protein: 4, fat: 13 },
  { name: '花生', alias: ['水煮花生', '炒花生米'], category: '零食', servingGrams: 30, servingDesc: '1把 (30g)', calories: 170, carbs: 6, protein: 7.5, fat: 14 },
  { name: '饼干(夹心)', alias: ['奥利奥', '夹心饼干'], category: '零食', servingGrams: 40, servingDesc: '4片 (40g)', calories: 200, carbs: 30, protein: 2, fat: 8 },
  { name: '蛋黄酥', category: '零食', servingGrams: 60, servingDesc: '1个 (60g)', calories: 265, carbs: 30, protein: 5, fat: 14 },
  { name: '凤梨酥', category: '零食', servingGrams: 40, servingDesc: '1个 (40g)', calories: 180, carbs: 26, protein: 2, fat: 8 },
  { name: '巧克力(黑)', alias: ['黑巧克力', '巧克力'], category: '零食', servingGrams: 30, servingDesc: '3小块 (30g)', calories: 155, carbs: 13, protein: 2.5, fat: 10 },
  { name: '巧克力(牛奶)', alias: ['牛奶巧克力'], category: '零食', servingGrams: 30, servingDesc: '3小块 (30g)', calories: 160, carbs: 16, protein: 2.5, fat: 9 },
  { name: '冰淇淋(香草)', alias: ['雪糕', 'ice cream', '冰淇淋'], category: '甜点', servingGrams: 100, servingDesc: '1球 (100g)', calories: 207, carbs: 24, protein: 3.5, fat: 11 },
  { name: '蛋糕(奶油)', alias: ['生日蛋糕', '奶油蛋糕'], category: '甜点', servingGrams: 100, servingDesc: '1块 (100g)', calories: 350, carbs: 42, protein: 4.5, fat: 17 },
  { name: '提拉米苏', category: '甜点', servingGrams: 80, servingDesc: '1块 (80g)', calories: 280, carbs: 28, protein: 4, fat: 16 },
  { name: '马卡龙', category: '甜点', servingGrams: 20, servingDesc: '1个 (20g)', calories: 85, carbs: 12, protein: 1, fat: 4 },
  { name: '蛋挞', alias: ['KFC蛋挞', '葡式蛋挞'], category: '甜点', servingGrams: 50, servingDesc: '1个 (50g)', calories: 170, carbs: 16, protein: 2.5, fat: 10 },
  { name: '麻薯', alias: ['糯米糍'], category: '甜点', servingGrams: 30, servingDesc: '1个 (30g)', calories: 75, carbs: 16, protein: 1, fat: 0.5 },
  { name: '果冻', category: '零食', servingGrams: 100, servingDesc: '1个 (100g)', calories: 55, carbs: 13.5, protein: 0.5, fat: 0 },
  { name: '牛肉干', category: '零食', servingGrams: 30, servingDesc: '1小袋 (30g)', calories: 105, carbs: 6, protein: 14, fat: 3 },
  { name: '猪肉脯', category: '零食', servingGrams: 30, servingDesc: '1小袋 (30g)', calories: 120, carbs: 10, protein: 10, fat: 5 },

  // ===== 品牌快餐 =====
  { name: '麦当劳巨无霸', alias: ['巨无霸', 'Big Mac'], category: '快餐', servingGrams: 220, servingDesc: '1个', calories: 530, carbs: 45, protein: 27, fat: 28 },
  { name: '麦当劳麦辣鸡腿堡', alias: ['麦辣鸡腿堡', '麦辣堡'], category: '快餐', servingGrams: 190, servingDesc: '1个', calories: 490, carbs: 42, protein: 22, fat: 24 },
  { name: '麦当劳双层吉士堡', alias: ['双层吉士堡'], category: '快餐', servingGrams: 200, servingDesc: '1个', calories: 440, carbs: 35, protein: 25, fat: 23 },
  { name: '麦当劳薯条(中)', alias: ['薯条', '麦当劳薯条'], category: '快餐', servingGrams: 110, servingDesc: '中份', calories: 340, carbs: 42, protein: 4.5, fat: 16 },
  { name: '麦当劳麦乐鸡', alias: ['麦乐鸡块', '鸡块'], category: '快餐', servingGrams: 100, servingDesc: '5块', calories: 270, carbs: 16, protein: 14, fat: 16 },
  { name: '肯德基原味鸡', alias: ['KFC原味鸡', '吮指原味鸡'], category: '快餐', servingGrams: 150, servingDesc: '1块', calories: 380, carbs: 8, protein: 30, fat: 25 },
  { name: '肯德基香辣鸡腿堡', alias: ['KFC汉堡', '香辣鸡腿堡'], category: '快餐', servingGrams: 200, servingDesc: '1个', calories: 510, carbs: 44, protein: 24, fat: 26 },
  { name: '肯德基新奥尔良烤翅', alias: ['烤翅', '新奥尔良烤翅'], category: '快餐', servingGrams: 90, servingDesc: '2只', calories: 195, carbs: 6, protein: 14, fat: 13 },
  { name: '小杨生煎', alias: ['生煎包', '生煎'], category: '快餐', servingGrams: 200, servingDesc: '4个', calories: 450, carbs: 40, protein: 16, fat: 22 },
  { name: '黄焖鸡米饭', alias: ['黄焖鸡'], category: '快餐', servingGrams: 450, servingDesc: '1份', calories: 560, carbs: 60, protein: 28, fat: 20 },
  { name: '麻辣烫', alias: ['冒菜'], category: '快餐', servingGrams: 400, servingDesc: '1碗', calories: 420, carbs: 35, protein: 20, fat: 20 },
  { name: '螺蛳粉', alias: ['螺蛳面'], category: '快餐', servingGrams: 400, servingDesc: '1袋', calories: 560, carbs: 65, protein: 15, fat: 24 },
  { name: '肉夹馍', alias: ['陕西肉夹馍', '腊汁肉夹馍'], category: '快餐', servingGrams: 150, servingDesc: '1个', calories: 360, carbs: 32, protein: 16, fat: 17 },
  { name: '凉皮', alias: ['陕西凉皮', '擀面皮'], category: '快餐', servingGrams: 250, servingDesc: '1份', calories: 280, carbs: 45, protein: 6, fat: 8 },
  { name: '沙县拌面', alias: ['拌面', '花生酱拌面'], category: '快餐', servingGrams: 250, servingDesc: '1份', calories: 420, carbs: 55, protein: 10, fat: 17 },
  { name: '沙县蒸饺', alias: ['蒸饺'], category: '快餐', servingGrams: 150, servingDesc: '1份', calories: 240, carbs: 30, protein: 10, fat: 8 },
  { name: '烤串(混合)', alias: ['烧烤', '撸串'], category: '快餐', servingGrams: 200, servingDesc: '10串', calories: 420, carbs: 8, protein: 30, fat: 28 },
  { name: '寿司(混合拼盘)', alias: ['sushi', '日料', '寿司'], category: '快餐', servingGrams: 200, servingDesc: '6-8个', calories: 300, carbs: 48, protein: 12, fat: 5 },
  { name: '关东煮', category: '快餐', servingGrams: 300, servingDesc: '1份', calories: 200, carbs: 25, protein: 10, fat: 7 },
  { name: '炸酱面(老北京)', category: '快餐', servingGrams: 300, servingDesc: '1碗', calories: 420, carbs: 52, protein: 13, fat: 16 },

  // ===== 火锅 =====
  { name: '火锅(清汤底/一顿)', alias: ['番茄锅底', '菌汤锅', '清汤火锅'], category: '火锅', servingGrams: 500, servingDesc: '含涮菜1顿', calories: 500, carbs: 40, protein: 30, fat: 25 },
  { name: '火锅(麻辣底/一顿)', alias: ['麻辣锅底', '重庆火锅', '四川火锅', '牛油火锅'], category: '火锅', servingGrams: 500, servingDesc: '含涮菜1顿', calories: 700, carbs: 40, protein: 30, fat: 45 },
  { name: '毛肚', category: '火锅', servingGrams: 80, servingDesc: '1盘 (80g)', calories: 48, carbs: 1, protein: 12, fat: 1.2 },
  { name: '午餐肉', category: '火锅', servingGrams: 80, servingDesc: '3片 (80g)', calories: 175, carbs: 3, protein: 6, fat: 15 },
  { name: '鸭血', category: '火锅', servingGrams: 100, servingDesc: '1份 (100g)', calories: 55, carbs: 1, protein: 8, fat: 1.5 },
  { name: '宽粉', alias: ['火锅粉条', '粉丝'], category: '火锅', servingGrams: 80, servingDesc: '1份干 (80g)', calories: 280, carbs: 65, protein: 1, fat: 0.5 },
  { name: '芝士丸', alias: ['芝士年糕'], category: '火锅', servingGrams: 60, servingDesc: '3个 (60g)', calories: 130, carbs: 12, protein: 5, fat: 7 },
  { name: '火锅蘸料(麻酱)', alias: ['麻酱蘸料'], category: '调味', servingGrams: 50, servingDesc: '1碗 (50g)', calories: 180, carbs: 5, protein: 4, fat: 16 },
  { name: '火锅蘸料(油碟)', alias: ['香油碟', '蒜泥油碟'], category: '调味', servingGrams: 30, servingDesc: '1碟 (30g)', calories: 250, carbs: 1, protein: 0, fat: 27 },

  // ===== 调味品 =====
  { name: '芝麻酱', alias: ['麻酱'], category: '调味', servingGrams: 20, servingDesc: '1勺 (20g)', calories: 120, carbs: 3, protein: 3, fat: 10.5 },
  { name: '辣椒油', category: '调味', servingGrams: 10, servingDesc: '1勺 (10g)', calories: 87, carbs: 0, protein: 0, fat: 9.5 },
  { name: '沙拉酱(千岛)', alias: ['千岛酱'], category: '调味', servingGrams: 15, servingDesc: '1勺 (15g)', calories: 65, carbs: 2, protein: 0.2, fat: 6 },
  { name: '番茄酱', alias: ['ketchup'], category: '调味', servingGrams: 15, servingDesc: '1勺 (15g)', calories: 15, carbs: 3.6, protein: 0.2, fat: 0 },
  { name: '蜂蜜', category: '调味', servingGrams: 15, servingDesc: '1勺 (15g)', calories: 48, carbs: 12, protein: 0.1, fat: 0 },
  { name: '白糖', alias: ['砂糖'], category: '调味', servingGrams: 5, servingDesc: '1小勺 (5g)', calories: 20, carbs: 5, protein: 0, fat: 0 },
  { name: '酱油(生抽)', alias: ['生抽', '老抽', '酱油'], category: '调味', servingGrams: 15, servingDesc: '1勺 (15ml)', calories: 8, carbs: 1.5, protein: 0.5, fat: 0 },

  // ===== 常见量词快捷入口 =====
  { name: '米饭(一碗)', alias: ['一碗米饭', '1碗米饭', '一碗饭'], category: '主食', servingGrams: 200, servingDesc: '1碗 (200g)', calories: 232, carbs: 51.8, protein: 5.2, fat: 0.6 },
  { name: '米饭(半碗)', alias: ['半碗米饭', '半碗饭', '半份米饭'], category: '主食', servingGrams: 100, servingDesc: '半碗 (100g)', calories: 116, carbs: 25.9, protein: 2.6, fat: 0.3 },
  { name: '面条(一碗)', alias: ['一碗面条', '一碗面'], category: '主食', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 275, carbs: 55, protein: 8.8, fat: 1.5 },
  { name: '粥(一碗)', alias: ['一碗粥', '一碗白粥'], category: '主食', servingGrams: 300, servingDesc: '1碗 (300g)', calories: 138, carbs: 29.4, protein: 3.3, fat: 0.9 },

  // ===== 茶饮/奶茶 =====
  { name: '珍珠奶茶(全糖)', alias: ['珍珠奶茶', '波霸奶茶', 'boba'], category: '饮品', servingGrams: 500, servingDesc: '中杯 (500ml)', calories: 360, carbs: 65, protein: 4, fat: 8 },
  { name: '珍珠奶茶(半糖)', category: '饮品', servingGrams: 500, servingDesc: '中杯 (500ml)', calories: 280, carbs: 48, protein: 4, fat: 6 },
  { name: '珍珠奶茶(无糖)', category: '饮品', servingGrams: 500, servingDesc: '中杯 (500ml)', calories: 200, carbs: 35, protein: 3, fat: 4 },
  { name: '芋泥奶茶', category: '饮品', servingGrams: 500, servingDesc: '中杯 (500ml)', calories: 400, carbs: 55, protein: 5, fat: 15 },
  { name: '杨枝甘露', category: '饮品', servingGrams: 500, servingDesc: '中杯 (500ml)', calories: 320, carbs: 52, protein: 3, fat: 10 },
  { name: '烤奶', alias: ['黑糖烤奶', '焦糖奶茶'], category: '饮品', servingGrams: 500, servingDesc: '中杯 (500ml)', calories: 300, carbs: 40, protein: 4, fat: 12 },
  { name: '多肉葡萄', alias: ['葡萄果茶'], category: '饮品', servingGrams: 500, servingDesc: '中杯 (500ml)', calories: 230, carbs: 45, protein: 1, fat: 4 },
  { name: '生椰拿铁', category: '饮品', servingGrams: 500, servingDesc: '中杯 (500ml)', calories: 180, carbs: 22, protein: 3, fat: 8 },
  { name: '奶盖绿茶', alias: ['奶盖茶', '芝士奶盖'], category: '饮品', servingGrams: 500, servingDesc: '中杯 (500ml)', calories: 280, carbs: 30, protein: 3, fat: 15 },
  { name: '伯牙绝弦', alias: ['原叶鲜奶茶', '轻乳茶'], category: '饮品', servingGrams: 500, servingDesc: '中杯 (500ml)', calories: 180, carbs: 18, protein: 3, fat: 8 },
  { name: '柠檬水', alias: ['手打柠檬茶'], category: '饮品', servingGrams: 500, servingDesc: '中杯 (500ml)', calories: 100, carbs: 25, protein: 0, fat: 0 },
  { name: '椰子水', category: '饮品', servingGrams: 350, servingDesc: '1杯 (350ml)', calories: 70, carbs: 15, protein: 0.5, fat: 0.3 },
  { name: '蜜雪冰城圣代', alias: ['圣代', '冰淇淋圣代'], category: '甜点', servingGrams: 200, servingDesc: '1杯 (200ml)', calories: 350, carbs: 50, protein: 4, fat: 14 },
  { name: '瑞幸生椰拿铁', alias: ['瑞幸拿铁'], category: '饮品', servingGrams: 450, servingDesc: '大杯 (450ml)', calories: 200, carbs: 25, protein: 3, fat: 9 },
  { name: '瑞幸冰美式', alias: ['冰美式', '美式咖啡'], category: '饮品', servingGrams: 350, servingDesc: '大杯 (350ml)', calories: 10, carbs: 0, protein: 0.5, fat: 0 },
  { name: '蜂蜜柚子茶', category: '饮品', servingGrams: 350, servingDesc: '1杯 (350ml)', calories: 150, carbs: 38, protein: 0, fat: 0 },
  { name: '酸梅汤', category: '饮品', servingGrams: 350, servingDesc: '1杯 (350ml)', calories: 100, carbs: 25, protein: 0, fat: 0 },
  { name: '气泡水', alias: ['苏打水', 'sparkling water'], category: '饮品', servingGrams: 350, servingDesc: '1瓶 (350ml)', calories: 0, carbs: 0, protein: 0, fat: 0 },

  // ===== 更多外卖/地方特色 =====
  { name: '小龙虾(麻辣)', alias: ['麻辣小龙虾', '小龙虾'], category: '海鲜', servingGrams: 500, servingDesc: '1份 (500g)', calories: 450, carbs: 15, protein: 40, fat: 22 },
  { name: '小龙虾(蒜蓉)', category: '海鲜', servingGrams: 500, servingDesc: '1份 (500g)', calories: 380, carbs: 12, protein: 38, fat: 18 },
  { name: '小龙虾(十三香)', category: '海鲜', servingGrams: 500, servingDesc: '1份 (500g)', calories: 420, carbs: 14, protein: 38, fat: 20 },
  { name: '重庆小面', alias: ['小面', '重庆面'], category: '主食', servingGrams: 300, servingDesc: '1碗 (300g)', calories: 420, carbs: 52, protein: 12, fat: 16 },
  { name: '酸辣粉', alias: ['红薯粉', '川粉'], category: '主食', servingGrams: 350, servingDesc: '1碗 (350g)', calories: 420, carbs: 55, protein: 8, fat: 15 },
  { name: '石锅拌饭', alias: ['韩式拌饭', '拌饭'], category: '主食', servingGrams: 400, servingDesc: '1份 (400g)', calories: 580, carbs: 65, protein: 20, fat: 22 },
  { name: '卤肉饭', alias: ['鲁肉饭', '卤肉便当'], category: '主食', servingGrams: 350, servingDesc: '1份 (350g)', calories: 560, carbs: 55, protein: 18, fat: 25 },
  { name: '鸡公煲', alias: ['鸡煲'], category: '快餐', servingGrams: 400, servingDesc: '1份 (400g)', calories: 480, carbs: 25, protein: 32, fat: 24 },
  { name: '麻辣拌', category: '快餐', servingGrams: 400, servingDesc: '1份 (400g)', calories: 450, carbs: 35, protein: 22, fat: 22 },
  { name: '冒菜', category: '快餐', servingGrams: 450, servingDesc: '1碗 (450g)', calories: 420, carbs: 30, protein: 25, fat: 18 },
  { name: '烤冷面', alias: ['东北烤冷面'], category: '快餐', servingGrams: 250, servingDesc: '1份 (250g)', calories: 380, carbs: 45, protein: 12, fat: 15 },
  { name: '鸡蛋灌饼', alias: ['灌饼', '鸡蛋饼'], category: '主食', servingGrams: 200, servingDesc: '1份 (200g)', calories: 450, carbs: 42, protein: 14, fat: 22 },
  { name: '葱油拌面', category: '主食', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 450, carbs: 55, protein: 10, fat: 20 },
  { name: '阳春面', alias: ['清汤面'], category: '主食', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 280, carbs: 45, protein: 8, fat: 8 },
  { name: '肉丝面', category: '主食', servingGrams: 350, servingDesc: '1碗 (350g)', calories: 380, carbs: 48, protein: 15, fat: 12 },
  { name: '大盘鸡拌面', alias: ['新疆大盘鸡'], category: '主食', servingGrams: 500, servingDesc: '1份 (500g)', calories: 650, carbs: 60, protein: 30, fat: 28 },

  // ===== 更多常见菜式 =====
  { name: '糖醋里脊', category: '肉类', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 520, carbs: 35, protein: 22, fat: 28 },
  { name: '干锅花菜', category: '蔬菜', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 280, carbs: 15, protein: 8, fat: 20 },
  { name: '干锅土豆片', category: '蔬菜', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 320, carbs: 30, protein: 6, fat: 18 },
  { name: '香辣虾', category: '海鲜', servingGrams: 250, servingDesc: '1盘 (250g)', calories: 350, carbs: 12, protein: 28, fat: 20 },
  { name: '毛血旺', alias: ['旺血旺'], category: '快餐', servingGrams: 400, servingDesc: '1份 (400g)', calories: 480, carbs: 15, protein: 30, fat: 30 },
  { name: '水煮肉片', alias: ['水煮肉'], category: '肉类', servingGrams: 300, servingDesc: '1盘 (300g)', calories: 420, carbs: 10, protein: 30, fat: 28 },
  { name: '番茄牛腩', alias: ['西红柿牛腩'], category: '肉类', servingGrams: 250, servingDesc: '1份 (250g)', calories: 250, carbs: 12, protein: 22, fat: 12 },
  { name: '咖喱鸡饭', alias: ['咖喱鸡肉饭'], category: '主食', servingGrams: 400, servingDesc: '1份 (400g)', calories: 520, carbs: 55, protein: 22, fat: 20 },
  { name: '照烧鸡排饭', alias: ['照烧鸡腿饭'], category: '主食', servingGrams: 400, servingDesc: '1份 (400g)', calories: 550, carbs: 60, protein: 25, fat: 18 },
  { name: '黑椒牛柳', alias: ['黑椒牛肉'], category: '肉类', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 250, carbs: 8, protein: 26, fat: 14 },
  { name: '葱爆羊肉', category: '肉类', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 320, carbs: 8, protein: 24, fat: 20 },
  { name: '爆炒腰花', alias: ['炒腰花'], category: '肉类', servingGrams: 180, servingDesc: '1盘 (180g)', calories: 240, carbs: 8, protein: 20, fat: 14 },
  { name: '酸菜白肉', category: '肉类', servingGrams: 250, servingDesc: '1份 (250g)', calories: 380, carbs: 8, protein: 18, fat: 30 },
  { name: '干煸芸豆', alias: ['干煸豆角'], category: '蔬菜', servingGrams: 180, servingDesc: '1盘 (180g)', calories: 220, carbs: 14, protein: 5, fat: 15 },
  { name: '木须肉', alias: ['木樨肉'], category: '肉类', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 300, carbs: 10, protein: 18, fat: 20 },
  { name: '蚂蚁上树', alias: ['肉末粉条'], category: '主食', servingGrams: 250, servingDesc: '1盘 (250g)', calories: 350, carbs: 38, protein: 12, fat: 15 },
  { name: '溜肉段', category: '肉类', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 380, carbs: 18, protein: 20, fat: 22 },
  { name: '蒜薹炒肉', alias: ['蒜苗炒肉'], category: '肉类', servingGrams: 200, servingDesc: '1盘 (200g)', calories: 280, carbs: 12, protein: 18, fat: 16 },
  { name: '豆角焖面', alias: ['焖面'], category: '主食', servingGrams: 350, servingDesc: '1份 (350g)', calories: 500, carbs: 58, protein: 16, fat: 20 },
  { name: '葱油饼', alias: ['油饼'], category: '主食', servingGrams: 150, servingDesc: '1张 (150g)', calories: 450, carbs: 45, protein: 8, fat: 24 },
  { name: '鸡蛋仔', category: '甜点', servingGrams: 100, servingDesc: '1份 (100g)', calories: 340, carbs: 42, protein: 8, fat: 15 },
  { name: '煎饺', alias: ['锅贴饺子', '煎水饺'], category: '主食', servingGrams: 200, servingDesc: '8个 (200g)', calories: 420, carbs: 35, protein: 14, fat: 22 },
  { name: '烤面筋', category: '零食', servingGrams: 80, servingDesc: '3串 (80g)', calories: 150, carbs: 12, protein: 10, fat: 7 },
  { name: '铁板鱿鱼', alias: ['烤鱿鱼串'], category: '海鲜', servingGrams: 120, servingDesc: '3串 (120g)', calories: 160, carbs: 8, protein: 20, fat: 5 },
  { name: '烤红薯', alias: ['烤地瓜'], category: '主食', servingGrams: 250, servingDesc: '1个 (250g)', calories: 215, carbs: 48, protein: 3, fat: 0.5 },
  { name: '糖炒栗子', alias: ['炒栗子', '烤栗子'], category: '零食', servingGrams: 100, servingDesc: '1份 (100g)', calories: 185, carbs: 40, protein: 4, fat: 1.5 },

  // ===== 轻食/减脂 =====
  { name: '鸡胸肉沙拉', alias: ['鸡胸沙拉'], category: '蔬菜', servingGrams: 300, servingDesc: '1份 (300g)', calories: 280, carbs: 12, protein: 30, fat: 12 },
  { name: '凯撒沙拉', alias: ['凯撒鸡排沙拉'], category: '蔬菜', servingGrams: 300, servingDesc: '1份 (300g)', calories: 350, carbs: 15, protein: 20, fat: 22 },
  { name: '牛油果鸡肉卷', category: '主食', servingGrams: 250, servingDesc: '1份 (250g)', calories: 380, carbs: 25, protein: 22, fat: 20 },
  { name: '藜麦沙拉', category: '蔬菜', servingGrams: 250, servingDesc: '1份 (250g)', calories: 250, carbs: 30, protein: 12, fat: 8 },
  { name: '水煮鸡胸肉(无油)', category: '肉类', servingGrams: 150, servingDesc: '1块 (150g)', calories: 165, carbs: 0, protein: 31, fat: 3.5 },
  { name: '水煮西兰花', category: '蔬菜', servingGrams: 150, servingDesc: '1盘 (150g)', calories: 50, carbs: 8, protein: 5, fat: 0.5 },
  { name: '水煮蛋', alias: ['白煮蛋', '煮鸡蛋', '鸡蛋'], category: '蛋类', servingGrams: 50, servingDesc: '1个 (50g)', calories: 72, carbs: 0.5, protein: 6.3, fat: 5 },
  { name: '即食鸡胸肉', alias: ['即食鸡胸'], category: '肉类', servingGrams: 100, servingDesc: '1袋 (100g)', calories: 120, carbs: 2, protein: 23, fat: 2.5 },
  { name: '全麦吐司', alias: ['全麦面包'], category: '主食', servingGrams: 60, servingDesc: '2片 (60g)', calories: 145, carbs: 24, protein: 5.5, fat: 3 },
  { name: '燕麦粥', alias: ['燕麦片泡牛奶'], category: '主食', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 180, carbs: 28, protein: 7, fat: 4 },

  // ===== 火锅补充 =====
  { name: '火锅肥牛', alias: ['肥牛卷', '火锅牛肉卷'], category: '火锅', servingGrams: 100, servingDesc: '1盘 (100g)', calories: 250, carbs: 0, protein: 15, fat: 20 },
  { name: '牛百叶', alias: ['千层肚', '毛肚'], category: '火锅', servingGrams: 80, servingDesc: '1盘 (80g)', calories: 40, carbs: 1, protein: 10, fat: 0.5 },
  { name: '黄喉', category: '火锅', servingGrams: 80, servingDesc: '1盘 (80g)', calories: 55, carbs: 2, protein: 12, fat: 1 },
  { name: '猪脑花', alias: ['脑花'], category: '火锅', servingGrams: 80, servingDesc: '1份 (80g)', calories: 105, carbs: 0, protein: 9, fat: 7.5 },
  { name: '鹅肠', category: '火锅', servingGrams: 80, servingDesc: '1盘 (80g)', calories: 50, carbs: 1, protein: 10, fat: 1 },
  { name: '酥肉', alias: ['现炸酥肉'], category: '火锅', servingGrams: 80, servingDesc: '1份 (80g)', calories: 230, carbs: 10, protein: 10, fat: 16 },
  { name: '红糖糍粑', alias: ['糍粑'], category: '甜点', servingGrams: 100, servingDesc: '4块 (100g)', calories: 280, carbs: 48, protein: 4, fat: 8 },
  { name: '冰粉', alias: ['红糖冰粉'], category: '甜点', servingGrams: 200, servingDesc: '1碗 (200g)', calories: 80, carbs: 20, protein: 0, fat: 0 },

  // ===== 速食/方便 =====
  { name: '方便面(泡)', alias: ['泡面', '速食面', '杯面'], category: '主食', servingGrams: 100, servingDesc: '1包干 (100g)', calories: 470, carbs: 55, protein: 8, fat: 20 },
  { name: '方便面(煮)', category: '主食', servingGrams: 300, servingDesc: '连汤1碗 (300g)', calories: 380, carbs: 42, protein: 8, fat: 17 },
  { name: '自热火锅', alias: ['自热米饭', '自热锅'], category: '快餐', servingGrams: 400, servingDesc: '1盒 (400g)', calories: 600, carbs: 45, protein: 20, fat: 32 },
  { name: '速冻水饺(猪肉)', alias: ['速冻饺子'], category: '主食', servingGrams: 200, servingDesc: '约12个 (200g)', calories: 400, carbs: 42, protein: 16, fat: 16 },
  { name: '速冻馄饨', category: '主食', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 320, carbs: 35, protein: 14, fat: 12 },
  { name: '速冻汤圆', alias: ['速冻元宵'], category: '主食', servingGrams: 100, servingDesc: '6个 (100g)', calories: 280, carbs: 44, protein: 5, fat: 9 },

  // ===== 零食补充 =====
  { name: '辣条', alias: ['卫龙辣条', '亲嘴烧'], category: '零食', servingGrams: 50, servingDesc: '1小袋 (50g)', calories: 220, carbs: 22, protein: 5, fat: 12 },
  { name: '旺旺雪饼', alias: ['雪饼'], category: '零食', servingGrams: 30, servingDesc: '3片 (30g)', calories: 145, carbs: 22, protein: 2, fat: 5.5 },
  { name: '旺旺仙贝', alias: ['仙贝'], category: '零食', servingGrams: 30, servingDesc: '3片 (30g)', calories: 150, carbs: 23, protein: 2, fat: 5 },
  { name: '话梅', alias: ['话梅干', '酸梅干'], category: '零食', servingGrams: 30, servingDesc: '5颗 (30g)', calories: 85, carbs: 20, protein: 0.5, fat: 0.2 },
  { name: '瓜子(炒)', alias: ['炒瓜子'], category: '零食', servingGrams: 30, servingDesc: '1把 (30g)', calories: 180, carbs: 5, protein: 7, fat: 15 },
  { name: '鱿鱼丝', alias: ['烤鱿鱼丝'], category: '零食', servingGrams: 30, servingDesc: '1小袋 (30g)', calories: 95, carbs: 4, protein: 14, fat: 1.5 },
  { name: '葡萄干', category: '零食', servingGrams: 30, servingDesc: '1小袋 (30g)', calories: 100, carbs: 22, protein: 1, fat: 0.2 },
  { name: '芒果干', alias: ['果干', '菠萝干'], category: '零食', servingGrams: 30, servingDesc: '1小袋 (30g)', calories: 95, carbs: 22, protein: 0.5, fat: 0.3 },
  { name: '海苔', alias: ['紫菜片', '即食海苔'], category: '零食', servingGrams: 10, servingDesc: '1小包 (10g)', calories: 35, carbs: 3, protein: 3, fat: 1 },
  { name: '每日坚果', alias: ['混合坚果小包'], category: '零食', servingGrams: 25, servingDesc: '1小袋 (25g)', calories: 145, carbs: 5, protein: 4, fat: 12 },
  { name: '鸡胸肉肠', alias: ['鸡肉肠'], category: '零食', servingGrams: 50, servingDesc: '1根 (50g)', calories: 60, carbs: 2, protein: 11, fat: 1.5 },
  { name: '蛋白棒', alias: ['代餐棒', '能量棒'], category: '零食', servingGrams: 60, servingDesc: '1根 (60g)', calories: 220, carbs: 20, protein: 20, fat: 7 },
  { name: '魔芋爽', alias: ['魔芋零食'], category: '零食', servingGrams: 20, servingDesc: '1小袋 (20g)', calories: 25, carbs: 4, protein: 1, fat: 0.8 },
  { name: '豆干零食', alias: ['香干零食', '麻辣豆干'], category: '零食', servingGrams: 50, servingDesc: '1小袋 (50g)', calories: 80, carbs: 4, protein: 8, fat: 3.5 },

  // ===== 北京 =====
  { name: '豆汁', category: '饮品', servingGrams: 300, servingDesc: '1碗 (300ml)', calories: 45, carbs: 8, protein: 2, fat: 0.5 },
  { name: '炒肝', alias: ['北京炒肝'], category: '快餐', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 180, carbs: 15, protein: 12, fat: 8 },
  { name: '爆肚', alias: ['水爆肚'], category: '快餐', servingGrams: 150, servingDesc: '1份 (150g)', calories: 120, carbs: 3, protein: 18, fat: 4 },
  { name: '驴打滚', category: '甜点', servingGrams: 100, servingDesc: '3块 (100g)', calories: 250, carbs: 45, protein: 5, fat: 6 },
  { name: '豌豆黄', category: '甜点', servingGrams: 80, servingDesc: '2块 (80g)', calories: 180, carbs: 35, protein: 5, fat: 2 },
  { name: '焦圈', category: '主食', servingGrams: 50, servingDesc: '2个 (50g)', calories: 240, carbs: 25, protein: 5, fat: 14 },
  { name: '糖火烧', category: '甜点', servingGrams: 80, servingDesc: '1个 (80g)', calories: 280, carbs: 42, protein: 5, fat: 10 },
  { name: '艾窝窝', category: '甜点', servingGrams: 50, servingDesc: '2个 (50g)', calories: 140, carbs: 25, protein: 3, fat: 3 },

  // ===== 上海/江浙 =====
  { name: '生煎包', alias: ['上海生煎'], category: '快餐', servingGrams: 200, servingDesc: '4个 (200g)', calories: 450, carbs: 40, protein: 16, fat: 22 },
  { name: '蟹壳黄', alias: ['蟹壳黄烧饼'], category: '主食', servingGrams: 60, servingDesc: '1个 (60g)', calories: 220, carbs: 28, protein: 5, fat: 10 },
  { name: '小笼包(上海)', alias: ['南翔小笼', '上海小笼'], category: '主食', servingGrams: 150, servingDesc: '1笼8个 (150g)', calories: 330, carbs: 38, protein: 14, fat: 13 },
  { name: '葱油拌面(上海)', category: '主食', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 480, carbs: 58, protein: 10, fat: 22 },
  { name: '排骨年糕', category: '快餐', servingGrams: 200, servingDesc: '1份 (200g)', calories: 420, carbs: 35, protein: 18, fat: 20 },
  { name: '双皮奶', alias: ['顺德双皮奶'], category: '甜点', servingGrams: 150, servingDesc: '1碗 (150g)', calories: 180, carbs: 18, protein: 6, fat: 9 },
  { name: '酒酿圆子', alias: ['汤圆甜酒'], category: '甜点', servingGrams: 200, servingDesc: '1碗 (200g)', calories: 280, carbs: 45, protein: 4, fat: 7 },
  { name: '大饼油条', alias: ['豆浆油条套餐'], category: '主食', servingGrams: 200, servingDesc: '1套 (200g)', calories: 480, carbs: 52, protein: 10, fat: 22 },

  // ===== 四川/重庆 =====
  { name: '红油抄手', alias: ['抄手', '馄饨(红油)'], category: '主食', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 380, carbs: 35, protein: 14, fat: 18 },
  { name: '甜水面', category: '主食', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 400, carbs: 55, protein: 8, fat: 15 },
  { name: '钵钵鸡', alias: ['冷锅串串'], category: '快餐', servingGrams: 200, servingDesc: '1份 (200g)', calories: 320, carbs: 10, protein: 24, fat: 20 },
  { name: '叶儿粑', category: '甜点', servingGrams: 80, servingDesc: '2个 (80g)', calories: 200, carbs: 30, protein: 4, fat: 7 },
  { name: '蛋烘糕', category: '甜点', servingGrams: 60, servingDesc: '1个 (60g)', calories: 170, carbs: 25, protein: 4, fat: 6 },
  { name: '红油兔头', alias: ['麻辣兔头'], category: '肉类', servingGrams: 120, servingDesc: '1个 (120g)', calories: 250, carbs: 3, protein: 22, fat: 16 },
  { name: '毛血旺(重庆)', category: '快餐', servingGrams: 450, servingDesc: '1份 (450g)', calories: 520, carbs: 18, protein: 32, fat: 32 },
  { name: '酸辣粉(重庆)', category: '主食', servingGrams: 350, servingDesc: '1碗 (350g)', calories: 380, carbs: 50, protein: 8, fat: 14 },

  // ===== 广东 =====
  { name: '肠粉(鲜虾)', alias: ['广式肠粉', '虾肠'], category: '主食', servingGrams: 200, servingDesc: '1份 (200g)', calories: 260, carbs: 35, protein: 12, fat: 7 },
  { name: '肠粉(猪肉)', alias: ['肉肠粉'], category: '主食', servingGrams: 200, servingDesc: '1份 (200g)', calories: 290, carbs: 34, protein: 13, fat: 9 },
  { name: '虾饺', alias: ['水晶虾饺'], category: '快餐', servingGrams: 100, servingDesc: '4个 (100g)', calories: 200, carbs: 18, protein: 12, fat: 8 },
  { name: '叉烧包', alias: ['蜜汁叉烧包'], category: '主食', servingGrams: 100, servingDesc: '2个 (100g)', calories: 280, carbs: 38, protein: 10, fat: 9 },
  { name: '烧卖(广式)', alias: ['广式烧卖'], category: '主食', servingGrams: 100, servingDesc: '4个 (100g)', calories: 240, carbs: 18, protein: 12, fat: 12 },
  { name: '煲仔饭(腊味)', alias: ['腊味煲仔饭'], category: '主食', servingGrams: 400, servingDesc: '1煲 (400g)', calories: 650, carbs: 65, protein: 20, fat: 28 },
  { name: '白切鸡饭', alias: ['豉油鸡饭'], category: '快餐', servingGrams: 350, servingDesc: '1份 (350g)', calories: 480, carbs: 55, protein: 22, fat: 15 },
  { name: '干炒牛河', alias: ['炒牛河', '干炒河粉'], category: '主食', servingGrams: 350, servingDesc: '1盘 (350g)', calories: 600, carbs: 62, protein: 18, fat: 26 },
  { name: '菠萝包', alias: ['菠萝油'], category: '甜点', servingGrams: 80, servingDesc: '1个 (80g)', calories: 300, carbs: 38, protein: 5, fat: 14 },
  { name: '姜撞奶', category: '甜点', servingGrams: 150, servingDesc: '1碗 (150g)', calories: 140, carbs: 15, protein: 5, fat: 5.5 },
  { name: '杨枝甘露(甜品)', alias: ['芒果西米露'], category: '甜点', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 250, carbs: 40, protein: 3, fat: 8 },
  { name: '糯米鸡(广式)', category: '主食', servingGrams: 200, servingDesc: '1个 (200g)', calories: 380, carbs: 52, protein: 14, fat: 12 },

  // ===== 陕西/西北 =====
  { name: '油泼面', alias: ['油泼扯面'], category: '主食', servingGrams: 300, servingDesc: '1碗 (300g)', calories: 450, carbs: 55, protein: 10, fat: 20 },
  { name: 'biangbiang面', alias: ['彪彪面', '裤带面'], category: '主食', servingGrams: 350, servingDesc: '1碗 (350g)', calories: 520, carbs: 60, protein: 12, fat: 22 },
  { name: '羊肉泡馍(陕西)', alias: ['牛羊肉泡馍'], category: '主食', servingGrams: 400, servingDesc: '1碗 (400g)', calories: 480, carbs: 50, protein: 24, fat: 18 },
  { name: '臊子面', alias: ['岐山臊子面'], category: '主食', servingGrams: 300, servingDesc: '1碗 (300g)', calories: 380, carbs: 48, protein: 14, fat: 12 },
  { name: '甑糕', alias: ['西安甑糕'], category: '甜点', servingGrams: 200, servingDesc: '1份 (200g)', calories: 320, carbs: 58, protein: 5, fat: 6 },
  { name: '千层油酥饼', category: '主食', servingGrams: 100, servingDesc: '1个 (100g)', calories: 350, carbs: 40, protein: 7, fat: 16 },

  // ===== 湖南/湖北 =====
  { name: '糖油粑粑', category: '甜点', servingGrams: 100, servingDesc: '3个 (100g)', calories: 280, carbs: 45, protein: 4, fat: 9 },
  { name: '湖南米粉', alias: ['长沙米粉', '常德米粉'], category: '主食', servingGrams: 350, servingDesc: '1碗 (350g)', calories: 400, carbs: 50, protein: 14, fat: 14 },
  { name: '口味虾', alias: ['长沙口味虾'], category: '海鲜', servingGrams: 400, servingDesc: '1份 (400g)', calories: 380, carbs: 12, protein: 35, fat: 18 },
  { name: '三鲜豆皮', alias: ['武汉豆皮', '老通城豆皮'], category: '主食', servingGrams: 200, servingDesc: '1份 (200g)', calories: 380, carbs: 35, protein: 15, fat: 18 },
  { name: '排骨藕汤', alias: ['莲藕排骨汤'], category: '汤类', servingGrams: 300, servingDesc: '1碗 (300ml)', calories: 200, carbs: 15, protein: 14, fat: 8 },
  { name: '面窝', category: '主食', servingGrams: 60, servingDesc: '1个 (60g)', calories: 200, carbs: 22, protein: 4, fat: 10 },

  // ===== 云南/贵州 =====
  { name: '过桥米线', alias: ['云南米线', '桥米线'], category: '主食', servingGrams: 500, servingDesc: '1大碗 (500g)', calories: 550, carbs: 60, protein: 22, fat: 20 },
  { name: '鲜花饼', alias: ['云南鲜花饼', '玫瑰饼'], category: '甜点', servingGrams: 50, servingDesc: '1个 (50g)', calories: 210, carbs: 28, protein: 3, fat: 9 },
  { name: '汽锅鸡', category: '肉类', servingGrams: 250, servingDesc: '1份 (250g)', calories: 280, carbs: 5, protein: 28, fat: 15 },
  { name: '丝娃娃', alias: ['贵州丝娃娃'], category: '快餐', servingGrams: 200, servingDesc: '1份 (200g)', calories: 280, carbs: 32, protein: 10, fat: 10 },
  { name: '肠旺面', alias: ['贵州肠旺面'], category: '主食', servingGrams: 300, servingDesc: '1碗 (300g)', calories: 480, carbs: 48, protein: 16, fat: 22 },

  // ===== 东北 =====
  { name: '粘豆包', category: '主食', servingGrams: 100, servingDesc: '3个 (100g)', calories: 240, carbs: 45, protein: 5, fat: 4 },
  { name: '东北冷面', alias: ['朝鲜冷面', '延吉冷面'], category: '主食', servingGrams: 350, servingDesc: '1大碗 (350g)', calories: 380, carbs: 55, protein: 12, fat: 8 },
  { name: '地三鲜(东北)', category: '蔬菜', servingGrams: 250, servingDesc: '1盘 (250g)', calories: 320, carbs: 28, protein: 7, fat: 18 },
  { name: '东北炖菜', alias: ['乱炖', '猪肉炖粉条'], category: '肉类', servingGrams: 300, servingDesc: '1碗 (300g)', calories: 420, carbs: 30, protein: 18, fat: 22 },
  { name: '烤冷面(东北)', category: '快餐', servingGrams: 200, servingDesc: '1份 (200g)', calories: 350, carbs: 40, protein: 10, fat: 14 },
  { name: '铁锅炖', alias: ['铁锅炖大鹅', '铁锅炖鱼'], category: '快餐', servingGrams: 400, servingDesc: '1份 (400g)', calories: 550, carbs: 25, protein: 35, fat: 30 },

  // ===== 新疆 =====
  { name: '烤包子(新疆)', alias: ['新疆烤包子', '薄皮包子'], category: '主食', servingGrams: 150, servingDesc: '3个 (150g)', calories: 420, carbs: 35, protein: 16, fat: 22 },
  { name: '拉条子', alias: ['新疆拌面', '手工拉面'], category: '主食', servingGrams: 350, servingDesc: '1盘 (350g)', calories: 520, carbs: 58, protein: 16, fat: 20 },
  { name: '抓饭', alias: ['新疆抓饭', '手抓饭'], category: '主食', servingGrams: 300, servingDesc: '1份 (300g)', calories: 520, carbs: 55, protein: 16, fat: 22 },
  { name: '烤羊肉串(新疆)', alias: ['红柳烤肉'], category: '肉类', servingGrams: 120, servingDesc: '4串 (120g)', calories: 300, carbs: 5, protein: 24, fat: 20 },
  { name: '馕', alias: ['新疆馕', '烤馕'], category: '主食', servingGrams: 150, servingDesc: '1个 (150g)', calories: 420, carbs: 60, protein: 10, fat: 12 },
  { name: '大盘鸡拌面', alias: ['新疆大盘鸡'], category: '主食', servingGrams: 500, servingDesc: '1份 (500g)', calories: 650, carbs: 60, protein: 30, fat: 28 },

  // ===== 福建/台湾 =====
  { name: '沙茶面', alias: ['厦门沙茶面'], category: '主食', servingGrams: 350, servingDesc: '1碗 (350g)', calories: 450, carbs: 45, protein: 18, fat: 18 },
  { name: '花生汤', alias: ['福建花生汤'], category: '甜点', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 250, carbs: 28, protein: 8, fat: 10 },
  { name: '蚵仔煎', alias: ['海蛎煎', '蚝烙'], category: '快餐', servingGrams: 200, servingDesc: '1份 (200g)', calories: 320, carbs: 22, protein: 14, fat: 18 },
  { name: '大肠包小肠', category: '快餐', servingGrams: 150, servingDesc: '1份 (150g)', calories: 380, carbs: 28, protein: 14, fat: 22 },
  { name: '卤肉饭(台湾)', alias: ['台式卤肉饭', '肉燥饭'], category: '主食', servingGrams: 300, servingDesc: '1份 (300g)', calories: 520, carbs: 52, protein: 16, fat: 24 },
  { name: '盐酥鸡', alias: ['咸酥鸡', '台湾盐酥鸡'], category: '快餐', servingGrams: 150, servingDesc: '1份 (150g)', calories: 380, carbs: 18, protein: 20, fat: 24 },
  { name: '芒果冰', alias: ['刨冰', '雪花冰'], category: '甜点', servingGrams: 250, servingDesc: '1碗 (250g)', calories: 220, carbs: 40, protein: 3, fat: 5 },
  { name: '胡椒饼', category: '主食', servingGrams: 100, servingDesc: '1个 (100g)', calories: 320, carbs: 32, protein: 12, fat: 15 },

  // ===== 广西 =====
  { name: '桂林米粉', alias: ['桂林卤粉'], category: '主食', servingGrams: 300, servingDesc: '1碗 (300g)', calories: 380, carbs: 48, protein: 14, fat: 12 },
  { name: '南宁老友粉', alias: ['老友粉'], category: '主食', servingGrams: 350, servingDesc: '1碗 (350g)', calories: 420, carbs: 50, protein: 16, fat: 14 },
  { name: '酸嘢', alias: ['酸野', '腌水果'], category: '零食', servingGrams: 100, servingDesc: '1份 (100g)', calories: 60, carbs: 14, protein: 0.5, fat: 0.2 },

  // ===== 兰州/西北 =====
  { name: '兰州牛肉面', alias: ['兰州拉面', '牛肉拉面'], category: '主食', servingGrams: 500, servingDesc: '1大碗 (500g)', calories: 520, carbs: 62, protein: 22, fat: 18 },

  // ===== 其他常见小吃 =====
  { name: '肉蛋堡', alias: ['鸡蛋肉堡'], category: '快餐', servingGrams: 150, servingDesc: '1个 (150g)', calories: 350, carbs: 25, protein: 15, fat: 19 },
  { name: '杂粮煎饼', alias: ['山东煎饼', '粗粮煎饼'], category: '主食', servingGrams: 200, servingDesc: '1套 (200g)', calories: 380, carbs: 45, protein: 12, fat: 14 },
  { name: '烤面筋(街头)', alias: ['烤面筋串'], category: '零食', servingGrams: 60, servingDesc: '2串 (60g)', calories: 130, carbs: 10, protein: 8, fat: 6 },
  { name: '炸串', alias: ['街头炸串'], category: '快餐', servingGrams: 150, servingDesc: '1份 (150g)', calories: 380, carbs: 18, protein: 15, fat: 25 },
  { name: '烤红薯(大)', alias: ['烤地瓜大'], category: '主食', servingGrams: 350, servingDesc: '1大个 (350g)', calories: 300, carbs: 67, protein: 4, fat: 0.7 },
  { name: '鸡蛋仔(港式)', alias: ['香港鸡蛋仔'], category: '甜点', servingGrams: 100, servingDesc: '1份 (100g)', calories: 340, carbs: 42, protein: 8, fat: 15 },
  { name: '菠萝油(港式)', category: '甜点', servingGrams: 120, servingDesc: '1个 (120g)', calories: 420, carbs: 40, protein: 6, fat: 24 },
  { name: '咖喱鱼蛋', alias: ['鱼丸串'], category: '零食', servingGrams: 80, servingDesc: '5颗 (80g)', calories: 130, carbs: 10, protein: 8, fat: 6 },
  { name: '碗仔翅', alias: ['仿鱼翅汤'], category: '汤类', servingGrams: 250, servingDesc: '1碗 (250ml)', calories: 120, carbs: 12, protein: 5, fat: 5 },
  { name: '车轮饼', alias: ['红豆饼', '烤馅饼'], category: '甜点', servingGrams: 60, servingDesc: '2个 (60g)', calories: 190, carbs: 28, protein: 3, fat: 7 },
  { name: '章鱼小丸子', alias: ['章鱼烧', 'takoyaki'], category: '快餐', servingGrams: 100, servingDesc: '6颗 (100g)', calories: 220, carbs: 22, protein: 6, fat: 11 },
  { name: '关东煮(综合)', alias: ['熬点'], category: '快餐', servingGrams: 300, servingDesc: '1份 (300g)', calories: 200, carbs: 25, protein: 10, fat: 7 },
  { name: '可丽饼', alias: ['手抓饼甜版'], category: '甜点', servingGrams: 100, servingDesc: '1份 (100g)', calories: 280, carbs: 32, protein: 5, fat: 14 },
  { name: '肉松小贝', alias: ['鲍师傅小贝'], category: '甜点', servingGrams: 60, servingDesc: '1个 (60g)', calories: 220, carbs: 22, protein: 5, fat: 12 },
  { name: '提拉米苏(切片)', alias: ['提拉米苏蛋糕'], category: '甜点', servingGrams: 80, servingDesc: '1块 (80g)', calories: 280, carbs: 28, protein: 4, fat: 16 },
];

// ============================================================
// 从中国食物成分表原始数据扩展数据库
// 原始数据仅含名称/热量/可食部/分类，宏量营养素由分类热量密度推算
// ============================================================

type MacroRatio = [number, number, number]; // [carb%, protein%, fat%]

function getMacroRatios(cal: number, cat: string): MacroRatio {
  switch (cat) {
    case '主食': return [0.85, 0.11, 0.04];
    case '豆制品':
      if (cal > 400) return [0.22, 0.38, 0.40];
      if (cal > 200) return [0.35, 0.35, 0.30];
      if (cal > 100) return [0.20, 0.38, 0.42];
      return [0.15, 0.35, 0.50];
    case '蔬菜':
      if (cal > 60) return [0.70, 0.18, 0.12];
      if (cal > 20) return [0.55, 0.25, 0.20];
      return [0.50, 0.28, 0.22];
    case '水果':
      if (cal > 500) return [0.10, 0.12, 0.78];
      if (cal > 150) return [0.60, 0.08, 0.32];
      if (cal > 30) return [0.92, 0.05, 0.03];
      return [0.88, 0.07, 0.05];
    case '肉类':
      if (cal > 500) return [0.02, 0.12, 0.86];
      if (cal > 250) return [0.03, 0.25, 0.72];
      if (cal > 150) return [0.02, 0.50, 0.48];
      return [0.02, 0.68, 0.30];
    case '蛋类':
      if (cal > 300) return [0.04, 0.30, 0.66];
      if (cal > 100) return [0.04, 0.37, 0.59];
      return [0.40, 0.55, 0.05];
    case '水产':
      if (cal > 250) return [0.05, 0.60, 0.35];
      if (cal > 80) return [0.03, 0.72, 0.25];
      return [0.05, 0.78, 0.17];
    case '奶制品':
      if (cal > 600) return [0.01, 0.01, 0.98];
      if (cal > 300) return [0.15, 0.25, 0.60];
      if (cal > 50) return [0.35, 0.25, 0.40];
      return [0.45, 0.40, 0.15];
    case '油脂': return [0, 0, 1];
    case '零食':
      if (cal > 500) return [0.52, 0.07, 0.41];
      if (cal > 300) return [0.55, 0.10, 0.35];
      return [0.60, 0.15, 0.25];
    case '甜点':
      if (cal > 400) return [0.55, 0.07, 0.38];
      if (cal > 200) return [0.60, 0.08, 0.32];
      return [0.70, 0.10, 0.20];
    case '饮品': return [0.90, 0.05, 0.05];
    case '菌藻':
      if (cal > 100) return [0.55, 0.25, 0.20];
      return [0.50, 0.30, 0.20];
    case '调味':
      if (cal > 500) return [0.25, 0.15, 0.60];
      if (cal > 100) return [0.40, 0.25, 0.35];
      return [0.50, 0.25, 0.25];
    default: return [0.50, 0.25, 0.25];
  }
}

function getServingForRaw(name: string, cat: string): { grams: number; desc: string } {
  if (name.includes('米饭')) return { grams: 200, desc: '1碗' };
  if (name.includes('粥')) return { grams: 300, desc: '1碗' };
  if (cat === '饮品' && name.includes('茶') && !name.includes('奶茶')) return { grams: 3, desc: '1泡(干)' };
  if (cat === '油脂') return { grams: 10, desc: '1勺' };

  const defaults: Record<string, { grams: number; desc: string }> = {
    '主食': { grams: 100, desc: '1份' },
    '豆制品': { grams: 100, desc: '1份' },
    '蔬菜': { grams: 150, desc: '1盘' },
    '水果': { grams: 100, desc: '1份' },
    '肉类': { grams: 100, desc: '1份' },
    '蛋类': { grams: 60, desc: '1个' },
    '水产': { grams: 100, desc: '1份' },
    '奶制品': { grams: 100, desc: '1份' },
    '零食': { grams: 30, desc: '1小份' },
    '甜点': { grams: 80, desc: '1份' },
    '饮品': { grams: 250, desc: '1杯' },
    '菌藻': { grams: 100, desc: '1份' },
    '调味': { grams: 15, desc: '1勺' },
  };
  return defaults[cat] || { grams: 100, desc: '1份' };
}

// 去重并扩展
(() => {
  const existing = new Set(FOOD_DATABASE.map(f => f.name));
  for (const [name, calPer100g, _edible, cat] of RAW_FOODS) {
    if (existing.has(name)) continue;
    const [cp, pp, fp] = getMacroRatios(calPer100g, cat);
    const serving = getServingForRaw(name, cat);
    const ratio = serving.grams / 100;
    FOOD_DATABASE.push({
      name,
      category: cat,
      servingGrams: serving.grams,
      servingDesc: `${serving.desc} (${serving.grams}g)`,
      calories: Math.round(calPer100g * ratio),
      carbs: Math.round((calPer100g * cp / 4) * ratio * 10) / 10,
      protein: Math.round((calPer100g * pp / 4) * ratio * 10) / 10,
      fat: Math.round((calPer100g * fp / 9) * ratio * 10) / 10,
    });
  }
})();
