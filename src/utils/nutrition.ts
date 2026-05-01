import { PlateItem, NutritionStatus, NutritionGoals, Meal, DailyRecord, RadarChartData, NutritionGap, RecommendedFood, FoodItem, UserProfile } from '@/types';
import { foods } from '@/data/foods';

export const calculateMealNutrition = (items: PlateItem[]) => {
  return {
    calories: items.reduce((sum, item) => sum + item.foodItem.calories * item.quantity, 0),
    protein: items.reduce((sum, item) => sum + item.foodItem.protein * item.quantity, 0),
    fat: items.reduce((sum, item) => sum + item.foodItem.fat * item.quantity, 0),
    carbs: items.reduce((sum, item) => sum + item.foodItem.carbs * item.quantity, 0),
    fiber: items.reduce((sum, item) => sum + item.foodItem.fiber * item.quantity, 0),
    sodium: items.reduce((sum, item) => sum + item.foodItem.sodium * item.quantity, 0),
  };
};

export const calculateTotalNutrition = (meals: Meal[]) => {
  const allItems = meals.flatMap(meal => meal.items);
  return calculateMealNutrition(allItems);
};

export const calculateNutritionStatus = (
  current: {
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
    fiber: number;
    sodium: number;
    vegetableServings: number;
  },
  goals: NutritionGoals
): NutritionStatus => {
  const calculatePercentage = (current: number, target: number) => {
    return target > 0 ? (current / target) * 100 : 0;
  };

  return {
    calories: {
      current: current.calories,
      target: goals.calories,
      percentage: calculatePercentage(current.calories, goals.calories),
      isOver: current.calories > goals.calories,
      isUnder: current.calories < goals.calories * 0.5,
    },
    protein: {
      current: current.protein,
      target: goals.protein,
      percentage: calculatePercentage(current.protein, goals.protein),
      isOver: current.protein > goals.protein * 1.5,
      isUnder: current.protein < goals.protein * 0.5,
    },
    fat: {
      current: current.fat,
      target: goals.fat,
      percentage: calculatePercentage(current.fat, goals.fat),
      isOver: current.fat > goals.fat * 1.2,
      isUnder: current.fat < goals.fat * 0.3,
    },
    carbs: {
      current: current.carbs,
      target: goals.carbs,
      percentage: calculatePercentage(current.carbs, goals.carbs),
      isOver: current.carbs > goals.carbs * 1.2,
      isUnder: current.carbs < goals.carbs * 0.3,
    },
    fiber: {
      current: current.fiber,
      target: goals.fiber,
      percentage: calculatePercentage(current.fiber, goals.fiber),
    },
    sodium: {
      current: current.sodium,
      target: goals.sodium,
      percentage: calculatePercentage(current.sodium, goals.sodium),
      isOver: current.sodium > goals.sodium,
    },
    vegetables: {
      current: current.vegetableServings,
      target: goals.vegetableServings,
      percentage: calculatePercentage(current.vegetableServings, goals.vegetableServings),
      isUnder: current.vegetableServings < goals.vegetableServings * 0.6,
    },
  };
};

export const calculateVegetableServings = (items: PlateItem[]): number => {
  return items
    .filter(item => item.foodItem.category === 'vegetable')
    .reduce((sum, item) => sum + item.quantity, 0);
};

export const generateRadarChartData = (status: NutritionStatus): RadarChartData[] => {
  return [
    {
      subject: '热量',
      A: Math.min(status.calories.percentage, 120),
      fullMark: 100,
    },
    {
      subject: '蛋白质',
      A: Math.min(status.protein.percentage, 120),
      fullMark: 100,
    },
    {
      subject: '脂肪',
      A: Math.min(status.fat.percentage, 120),
      fullMark: 100,
    },
    {
      subject: '碳水',
      A: Math.min(status.carbs.percentage, 120),
      fullMark: 100,
    },
    {
      subject: '纤维',
      A: Math.min(status.fiber.percentage, 120),
      fullMark: 100,
    },
    {
      subject: '蔬菜',
      A: Math.min(status.vegetables.percentage, 120),
      fullMark: 100,
    },
  ];
};

export const createDailyRecord = (
  date: string,
  meals: Meal[],
  goals: NutritionGoals
): DailyRecord => {
  const totalNutrition = calculateTotalNutrition(meals);
  const vegetableServings = calculateVegetableServings(meals.flatMap(m => m.items));
  
  const status = calculateNutritionStatus(
    {
      ...totalNutrition,
      vegetableServings,
    },
    goals
  );

  return {
    date,
    meals,
    totalNutrition,
    status,
  };
};

export const formatNutritionLabel = (value: number, unit: string): string => {
  if (value === 0) return `0${unit}`;
  if (value < 1) return `${value.toFixed(1)}${unit}`;
  if (value % 1 === 0) return `${Math.round(value)}${unit}`;
  return `${value.toFixed(1)}${unit}`;
};

export const getNutritionColor = (percentage: number): string => {
  if (percentage >= 100) return 'text-danger-500';
  if (percentage >= 80) return 'text-primary-500';
  if (percentage >= 50) return 'text-warning-500';
  return 'text-blue-500';
};

export const getProgressBarColor = (percentage: number): string => {
  if (percentage >= 100) return 'bg-danger-500';
  if (percentage >= 80) return 'bg-primary-500';
  if (percentage >= 50) return 'bg-warning-500';
  return 'bg-blue-500';
};

export const calculateNutritionGaps = (status: NutritionStatus): NutritionGap[] => {
  const gaps: NutritionGap[] = [];
  
  const nutrientMap: Array<{
    key: keyof NutritionStatus;
    label: string;
    unit: string;
  }> = [
    { key: 'protein', label: '蛋白质', unit: 'g' },
    { key: 'fiber', label: '膳食纤维', unit: 'g' },
    { key: 'calories', label: '热量', unit: 'kcal' },
    { key: 'carbs', label: '碳水化合物', unit: 'g' },
    { key: 'fat', label: '脂肪', unit: 'g' },
    { key: 'sodium', label: '钠', unit: 'mg' },
  ];

  nutrientMap.forEach(({ key, label, unit }) => {
    const nutrient = status[key] as {
      current: number;
      target: number;
      percentage: number;
      isUnder?: boolean;
    };
    
    if (nutrient.percentage < 80) {
      gaps.push({
        nutrient: key as NutritionGap['nutrient'],
        label,
        current: nutrient.current,
        target: nutrient.target,
        deficit: nutrient.target - nutrient.current,
        percentage: nutrient.percentage,
      });
    }
  });

  return gaps.sort((a, b) => a.percentage - b.percentage);
};

export const isFoodRestricted = (food: FoodItem, profile: UserProfile): boolean => {
  const foodNameLower = food.name.toLowerCase();
  const foodTagsLower = food.tags.map(t => t.toLowerCase());
  
  if (profile.allergies) {
    for (const allergy of profile.allergies) {
      const allergyLower = allergy.toLowerCase();
      if (foodNameLower.includes(allergyLower) || 
          foodTagsLower.some(tag => tag.includes(allergyLower))) {
        return true;
      }
    }
  }
  
  if (profile.dislikes) {
    for (const dislike of profile.dislikes) {
      const dislikeLower = dislike.toLowerCase();
      if (foodNameLower.includes(dislikeLower) || 
          foodTagsLower.some(tag => tag.includes(dislikeLower))) {
        return true;
      }
    }
  }
  
  return false;
};

export const getFilteredFoods = (profile: UserProfile): FoodItem[] => {
  return foods.filter(food => !isFoodRestricted(food, profile));
};

const categoryNutrientFocus: Record<string, Array<keyof FoodItem>> = {
  vegetable: ['fiber'],
  fruit: ['fiber', 'carbs'],
  protein: ['protein'],
  grain: ['carbs', 'fiber'],
  dairy: ['protein', 'fat'],
  nut: ['protein', 'fat'],
  seafood: ['protein', 'fat'],
  other: [],
};

export const recommendFoodsForGaps = (
  gaps: NutritionGap[],
  profile: UserProfile,
  limit: number = 5
): RecommendedFood[] => {
  const availableFoods = getFilteredFoods(profile);
  
  if (gaps.length === 0) {
    return availableFoods.slice(0, limit).map(food => ({
      food,
      reason: '营养均衡，推荐多样化选择',
      gapPercentage: 100,
    }));
  }

  const scoredFoods: Array<{
    food: FoodItem;
    score: number;
    reasons: string[];
    topGapPercentage: number;
  }> = [];

  for (const food of availableFoods) {
    let score = 0;
    const reasons: string[] = [];
    let topGapPercentage = 100;

    for (const gap of gaps) {
      if (gap.percentage < topGapPercentage) {
        topGapPercentage = gap.percentage;
      }

      const nutrientKey = gap.nutrient as keyof FoodItem;
      if (nutrientKey in food && food[nutrientKey] > 0) {
        const nutrientValue = food[nutrientKey] as number;
        
        if (gap.nutrient === 'calories' && nutrientValue > 50) {
          score += (100 - gap.percentage) * 2;
          reasons.push(`富含热量`);
        } else if (gap.nutrient === 'protein' && nutrientValue > 5) {
          score += (100 - gap.percentage) * 3;
          reasons.push(`高蛋白`);
        } else if (gap.nutrient === 'fiber' && nutrientValue > 2) {
          score += (100 - gap.percentage) * 3;
          reasons.push(`高纤维`);
        } else if (gap.nutrient === 'carbs' && nutrientValue > 10) {
          score += (100 - gap.percentage) * 2;
          reasons.push(`含碳水化合物`);
        } else if (gap.nutrient === 'fat' && nutrientValue > 3) {
          score += (100 - gap.percentage) * 1.5;
          reasons.push(`含健康脂肪`);
        }
      }
    }

    if (reasons.length > 0 || gaps.length === 0) {
      scoredFoods.push({
        food,
        score,
        reasons: reasons.length > 0 ? reasons : ['营养丰富'],
        topGapPercentage,
      });
    }
  }

  scoredFoods.sort((a, b) => b.score - a.score);

  return scoredFoods.slice(0, limit).map(item => ({
    food: item.food,
    reason: item.reasons.join('、'),
    gapPercentage: item.topGapPercentage,
  }));
};
