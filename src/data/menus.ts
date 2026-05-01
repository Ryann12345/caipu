import { RecommendedMenu, PlateItem, FoodItem } from '@/types';
import { getFoodById } from './foods';

const createPlateItem = (foodId: string, quantity: number): PlateItem => {
  const food = getFoodById(foodId);
  if (!food) {
    throw new Error(`Food item not found: ${foodId}`);
  }
  return {
    id: `plate-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    foodItem: food,
    quantity,
  };
};

const calculateTotalNutrition = (meals: { items: PlateItem[] }[]) => {
  let totalCalories = 0;
  let totalProtein = 0;
  let totalFat = 0;
  let totalCarbs = 0;

  meals.forEach(meal => {
    meal.items.forEach(item => {
      const multiplier = item.quantity;
      totalCalories += item.foodItem.calories * multiplier;
      totalProtein += item.foodItem.protein * multiplier;
      totalFat += item.foodItem.fat * multiplier;
      totalCarbs += item.foodItem.carbs * multiplier;
    });
  });

  return {
    calories: Math.round(totalCalories),
    protein: Math.round(totalProtein * 10) / 10,
    fat: Math.round(totalFat * 10) / 10,
    carbs: Math.round(totalCarbs * 10) / 10,
  };
};

const createVegetarianMenu = (): RecommendedMenu => {
  const meals = [
    {
      type: 'breakfast' as const,
      items: [
        createPlateItem('food-19', 0.5),
        createPlateItem('food-21', 1),
        createPlateItem('food-7', 1),
      ],
    },
    {
      type: 'lunch' as const,
      items: [
        createPlateItem('food-15', 1.5),
        createPlateItem('food-1', 1),
        createPlateItem('food-17', 1),
        createPlateItem('food-3', 0.5),
      ],
    },
    {
      type: 'dinner' as const,
      items: [
        createPlateItem('food-4', 1),
        createPlateItem('food-2', 1),
        createPlateItem('food-6', 0.5),
        createPlateItem('food-18', 0.8),
      ],
    },
  ];

  return {
    id: 'menu-vegetarian-1',
    name: '清新素食套餐',
    description: '富含植物蛋白和膳食纤维的健康素食套餐，适合追求健康生活的素食爱好者。',
    category: '素食',
    meals,
    totalNutrition: calculateTotalNutrition(meals),
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=colorful%20vegetarian%20meal%20spread%20with%20fresh%20vegetables%20tofu%20whole%20grains%20healthy%20green%20food%20photography%20white%20background&image_size=landscape_4_3',
    tags: ['素食', '高纤维', '低脂肪'],
  };
};

const createHighProteinMenu = (): RecommendedMenu => {
  const meals = [
    {
      type: 'breakfast' as const,
      items: [
        createPlateItem('food-12', 2),
        createPlateItem('food-22', 1),
        createPlateItem('food-8', 1),
      ],
    },
    {
      type: 'lunch' as const,
      items: [
        createPlateItem('food-11', 1.5),
        createPlateItem('food-1', 1),
        createPlateItem('food-17', 1),
        createPlateItem('food-21', 0.5),
      ],
    },
    {
      type: 'dinner' as const,
      items: [
        createPlateItem('food-13', 1.2),
        createPlateItem('food-2', 1),
        createPlateItem('food-18', 0.8),
        createPlateItem('food-9', 1),
      ],
    },
  ];

  return {
    id: 'menu-highprotein-1',
    name: '高蛋白增肌套餐',
    description: '专为健身爱好者设计的高蛋白套餐，富含优质蛋白质，支持肌肉修复和生长。',
    category: '增肌',
    meals,
    totalNutrition: calculateTotalNutrition(meals),
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=high%20protein%20bodybuilding%20meal%20with%20grilled%20chicken%20breast%20salmon%20eggs%20lean%20beef%20bodybuilder%20diet%20food%20photography%20white%20background&image_size=landscape_4_3',
    tags: ['高蛋白', '增肌', '低脂肪'],
  };
};

const createLowCalorieMenu = (): RecommendedMenu => {
  const meals = [
    {
      type: 'breakfast' as const,
      items: [
        createPlateItem('food-22', 1),
        createPlateItem('food-10', 0.5),
        createPlateItem('food-7', 0.5),
      ],
    },
    {
      type: 'lunch' as const,
      items: [
        createPlateItem('food-16', 1),
        createPlateItem('food-5', 1),
        createPlateItem('food-6', 1),
        createPlateItem('food-3', 1),
      ],
    },
    {
      type: 'dinner' as const,
      items: [
        createPlateItem('food-11', 1),
        createPlateItem('food-2', 1),
        createPlateItem('food-1', 0.5),
        createPlateItem('food-4', 0.5),
      ],
    },
  ];

  return {
    id: 'menu-lowcal-1',
    name: '低卡减脂套餐',
    description: '控制热量摄入的同时保证营养均衡，科学配比，健康减脂不挨饿。',
    category: '减脂',
    meals,
    totalNutrition: calculateTotalNutrition(meals),
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=low%20calorie%20weight%20loss%20meal%20with%20fresh%20salad%20grilled%20shrimp%20lean%20chicken%20colorful%20vegetables%20healthy%20diet%20food%20photography%20white%20background&image_size=landscape_4_3',
    tags: ['低卡', '减脂', '高纤维'],
  };
};

const createMediterraneanMenu = (): RecommendedMenu => {
  const meals = [
    {
      type: 'breakfast' as const,
      items: [
        createPlateItem('food-20', 1),
        createPlateItem('food-21', 1),
        createPlateItem('food-9', 1),
        createPlateItem('food-24', 0.5),
      ],
    },
    {
      type: 'lunch' as const,
      items: [
        createPlateItem('food-13', 1),
        createPlateItem('food-1', 1),
        createPlateItem('food-3', 1),
        createPlateItem('food-17', 1),
        createPlateItem('food-25', 0.5),
      ],
    },
    {
      type: 'dinner' as const,
      items: [
        createPlateItem('food-14', 1),
        createPlateItem('food-5', 1),
        createPlateItem('food-6', 1),
        createPlateItem('food-18', 0.8),
      ],
    },
  ];

  return {
    id: 'menu-mediter-1',
    name: '地中海风味套餐',
    description: '富含不饱和脂肪酸和抗氧化物质的地中海饮食，有益心血管健康。',
    category: '健康',
    meals,
    totalNutrition: calculateTotalNutrition(meals),
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mediterranean%20diet%20meal%20with%20salmon%20olives%20whole%20grain%20bread%20fresh%20vegetables%20nuts%20healthy%20heart%20food%20photography%20white%20background&image_size=landscape_4_3',
    tags: ['地中海', '心血管', '抗氧化'],
  };
};

export const recommendedMenus: RecommendedMenu[] = [
  createVegetarianMenu(),
  createHighProteinMenu(),
  createLowCalorieMenu(),
  createMediterraneanMenu(),
];

export const getMenuById = (id: string): RecommendedMenu | undefined => {
  return recommendedMenus.find(menu => menu.id === id);
};

export const getMenusByCategory = (category: string): RecommendedMenu[] => {
  return recommendedMenus.filter(menu => menu.category === category);
};
