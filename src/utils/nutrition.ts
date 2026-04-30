import { PlateItem, NutritionStatus, NutritionGoals, Meal, DailyRecord, RadarChartData } from '@/types';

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
