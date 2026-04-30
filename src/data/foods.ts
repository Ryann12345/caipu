import { FoodItem } from '@/types';

export const foods: FoodItem[] = [
  // 蔬菜类
  {
    id: 'food-1',
    name: '西兰花',
    category: 'vegetable',
    portion: 100,
    portionUnit: 'g',
    calories: 34,
    protein: 2.8,
    fat: 0.4,
    carbs: 7,
    fiber: 2.6,
    sodium: 41,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20broccoli%20florets%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['低卡', '高纤维', '十字花科']
  },
  {
    id: 'food-2',
    name: '菠菜',
    category: 'vegetable',
    portion: 100,
    portionUnit: 'g',
    calories: 23,
    protein: 2.9,
    fat: 0.4,
    carbs: 3.6,
    fiber: 2.2,
    sodium: 79,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20spinach%20leaves%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['低卡', '高铁', '绿叶菜']
  },
  {
    id: 'food-3',
    name: '西红柿',
    category: 'vegetable',
    portion: 100,
    portionUnit: 'g',
    calories: 18,
    protein: 0.9,
    fat: 0.2,
    carbs: 3.9,
    fiber: 1.2,
    sodium: 5,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ripe%20red%20tomatoes%20whole%20and%20sliced%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['低卡', '番茄红素', '抗氧化']
  },
  {
    id: 'food-4',
    name: '胡萝卜',
    category: 'vegetable',
    portion: 100,
    portionUnit: 'g',
    calories: 41,
    protein: 0.9,
    fat: 0.2,
    carbs: 9.6,
    fiber: 2.8,
    sodium: 69,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20orange%20carrots%20whole%20and%20sliced%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['胡萝卜素', '护眼', '根茎类']
  },
  {
    id: 'food-5',
    name: '黄瓜',
    category: 'vegetable',
    portion: 100,
    portionUnit: 'g',
    calories: 16,
    protein: 0.6,
    fat: 0.1,
    carbs: 3.6,
    fiber: 0.5,
    sodium: 2,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20green%20cucumbers%20whole%20and%20sliced%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['极低卡', '补水', '凉拌菜']
  },
  {
    id: 'food-6',
    name: '生菜',
    category: 'vegetable',
    portion: 100,
    portionUnit: 'g',
    calories: 15,
    protein: 1.4,
    fat: 0.2,
    carbs: 2.1,
    fiber: 1.1,
    sodium: 28,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20green%20lettuce%20leaves%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['极低卡', '沙拉', '绿叶菜']
  },

  // 水果类
  {
    id: 'food-7',
    name: '苹果',
    category: 'fruit',
    portion: 100,
    portionUnit: 'g',
    calories: 52,
    protein: 0.3,
    fat: 0.2,
    carbs: 14,
    fiber: 2.4,
    sodium: 1,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=red%20apple%20whole%20and%20sliced%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['果胶', '膳食纤维', '低GI']
  },
  {
    id: 'food-8',
    name: '香蕉',
    category: 'fruit',
    portion: 100,
    portionUnit: 'g',
    calories: 89,
    protein: 1.1,
    fat: 0.3,
    carbs: 23,
    fiber: 2.6,
    sodium: 1,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=yellow%20bananas%20whole%20and%20sliced%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['钾', '快速能量', '运动补给']
  },
  {
    id: 'food-9',
    name: '橙子',
    category: 'fruit',
    portion: 100,
    portionUnit: 'g',
    calories: 47,
    protein: 0.9,
    fat: 0.1,
    carbs: 12,
    fiber: 2.2,
    sodium: 0,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20orange%20whole%20and%20sliced%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['维生素C', '类黄酮', '柑橘']
  },
  {
    id: 'food-10',
    name: '蓝莓',
    category: 'fruit',
    portion: 100,
    portionUnit: 'g',
    calories: 57,
    protein: 0.7,
    fat: 0.3,
    carbs: 14,
    fiber: 2.4,
    sodium: 1,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20blueberries%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['花青素', '抗氧化', '护眼']
  },

  // 蛋白质类
  {
    id: 'food-11',
    name: '鸡胸肉',
    category: 'protein',
    portion: 100,
    portionUnit: 'g',
    calories: 165,
    protein: 31,
    fat: 3.6,
    carbs: 0,
    fiber: 0,
    sodium: 74,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=raw%20chicken%20breast%20fillets%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['高蛋白', '低脂肪', '减脂首选']
  },
  {
    id: 'food-12',
    name: '鸡蛋',
    category: 'protein',
    portion: 50,
    portionUnit: 'g（约1个）',
    calories: 78,
    protein: 6,
    fat: 5,
    carbs: 0.6,
    fiber: 0,
    sodium: 62,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=whole%20and%20cracked%20chicken%20eggs%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['完全蛋白', '胆碱', '早餐首选']
  },
  {
    id: 'food-13',
    name: '三文鱼',
    category: 'seafood',
    portion: 100,
    portionUnit: 'g',
    calories: 208,
    protein: 20,
    fat: 13,
    carbs: 0,
    fiber: 0,
    sodium: 59,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20salmon%20fillet%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['Omega-3', '优质蛋白', '深海鱼']
  },
  {
    id: 'food-14',
    name: '瘦牛肉',
    category: 'protein',
    portion: 100,
    portionUnit: 'g',
    calories: 250,
    protein: 26,
    fat: 15,
    carbs: 0,
    fiber: 0,
    sodium: 72,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=lean%20beef%20steak%20raw%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['铁', '锌', '高蛋白']
  },
  {
    id: 'food-15',
    name: '豆腐',
    category: 'protein',
    portion: 100,
    portionUnit: 'g',
    calories: 76,
    protein: 8,
    fat: 4.8,
    carbs: 1.9,
    fiber: 0.3,
    sodium: 7,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20white%20tofu%20blocks%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['植物蛋白', '大豆异黄酮', '低卡']
  },
  {
    id: 'food-16',
    name: '虾仁',
    category: 'seafood',
    portion: 100,
    portionUnit: 'g',
    calories: 99,
    protein: 24,
    fat: 0.3,
    carbs: 0.2,
    fiber: 0,
    sodium: 148,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20peeled%20shrimp%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['高蛋白', '极低脂', '海鲜']
  },

  // 谷物类
  {
    id: 'food-17',
    name: '糙米饭',
    category: 'grain',
    portion: 100,
    portionUnit: 'g',
    calories: 111,
    protein: 2.6,
    fat: 0.9,
    carbs: 23,
    fiber: 1.8,
    sodium: 5,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cooked%20brown%20rice%20bowl%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['全谷物', '低GI', '膳食纤维']
  },
  {
    id: 'food-18',
    name: '白米饭',
    category: 'grain',
    portion: 100,
    portionUnit: 'g',
    calories: 130,
    protein: 2.7,
    fat: 0.3,
    carbs: 28,
    fiber: 0.4,
    sodium: 1,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cooked%20white%20rice%20bowl%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['精制谷物', '快速能量', '主食']
  },
  {
    id: 'food-19',
    name: '燕麦片',
    category: 'grain',
    portion: 100,
    portionUnit: 'g',
    calories: 389,
    protein: 17,
    fat: 7,
    carbs: 66,
    fiber: 11,
    sodium: 2,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=rolled%20oats%20in%20bowl%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['β-葡聚糖', '降胆固醇', '早餐']
  },
  {
    id: 'food-20',
    name: '全麦面包',
    category: 'grain',
    portion: 100,
    portionUnit: 'g',
    calories: 247,
    protein: 13,
    fat: 4.2,
    carbs: 41,
    fiber: 7,
    sodium: 524,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=whole%20grain%20bread%20slices%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['全谷物', '膳食纤维', '早餐']
  },

  // 乳制品
  {
    id: 'food-21',
    name: '脱脂牛奶',
    category: 'dairy',
    portion: 100,
    portionUnit: 'ml',
    calories: 37,
    protein: 3.4,
    fat: 0.1,
    carbs: 5,
    fiber: 0,
    sodium: 44,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=glass%20of%20skim%20milk%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['高钙', '低脂', '蛋白质']
  },
  {
    id: 'food-22',
    name: '希腊酸奶',
    category: 'dairy',
    portion: 100,
    portionUnit: 'g',
    calories: 100,
    protein: 10,
    fat: 0.7,
    carbs: 6,
    fiber: 0,
    sodium: 36,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=greek%20yogurt%20in%20bowl%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['高蛋白', '益生菌', '低卡']
  },
  {
    id: 'food-23',
    name: '奶酪',
    category: 'dairy',
    portion: 30,
    portionUnit: 'g（约1片）',
    calories: 113,
    protein: 7,
    fat: 9,
    carbs: 0.4,
    fiber: 0,
    sodium: 174,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sliced%20yellow%20cheese%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['高钙', '蛋白质', '高脂']
  },

  // 坚果类
  {
    id: 'food-24',
    name: '杏仁',
    category: 'nut',
    portion: 28,
    portionUnit: 'g（约20颗）',
    calories: 164,
    protein: 6,
    fat: 14,
    carbs: 6,
    fiber: 3.5,
    sodium: 0,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=whole%20almonds%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['维生素E', '不饱和脂肪酸', '健康零食']
  },
  {
    id: 'food-25',
    name: '核桃',
    category: 'nut',
    portion: 28,
    portionUnit: 'g（约7颗）',
    calories: 185,
    protein: 4,
    fat: 18,
    carbs: 4,
    fiber: 2,
    sodium: 0,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=shelled%20walnuts%20on%20white%20background%20food%20photography&image_size=square',
    tags: ['Omega-3', '抗氧化', '补脑']
  }
];

export const getFoodById = (id: string): FoodItem | undefined => {
  return foods.find(food => food.id === id);
};

export const getFoodsByCategory = (category: string): FoodItem[] => {
  return foods.filter(food => food.category === category);
};

export const searchFoods = (query: string): FoodItem[] => {
  const lowerQuery = query.toLowerCase();
  return foods.filter(food => 
    food.name.toLowerCase().includes(lowerQuery) ||
    food.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
};
