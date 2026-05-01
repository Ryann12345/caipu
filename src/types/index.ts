export type MealType = 'breakfast' | 'lunch' | 'dinner';

export type FoodCategory = 
  | 'vegetable' 
  | 'fruit' 
  | 'protein' 
  | 'grain' 
  | 'dairy' 
  | 'nut' 
  | 'seafood' 
  | 'other';

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  portion: number;
  portionUnit: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  sodium: number;
  image: string;
  tags: string[];
}

export interface PlateItem {
  id: string;
  foodItem: FoodItem;
  quantity: number;
  customCalories?: number;
  customProtein?: number;
  customFat?: number;
  customCarbs?: number;
}

export interface Meal {
  id: string;
  type: MealType;
  name: string;
  items: PlateItem[];
  timestamp: number;
}

export interface NutritionGoals {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  sodium: number;
  vegetableServings: number;
}

export interface NutritionStatus {
  calories: {
    current: number;
    target: number;
    percentage: number;
    isOver: boolean;
    isUnder: boolean;
  };
  protein: {
    current: number;
    target: number;
    percentage: number;
    isOver: boolean;
    isUnder: boolean;
  };
  fat: {
    current: number;
    target: number;
    percentage: number;
    isOver: boolean;
    isUnder: boolean;
  };
  carbs: {
    current: number;
    target: number;
    percentage: number;
    isOver: boolean;
    isUnder: boolean;
  };
  fiber: {
    current: number;
    target: number;
    percentage: number;
  };
  sodium: {
    current: number;
    target: number;
    percentage: number;
    isOver: boolean;
  };
  vegetables: {
    current: number;
    target: number;
    percentage: number;
    isUnder: boolean;
  };
}

export interface SavedMeal {
  id: string;
  name: string;
  type: MealType;
  items: PlateItem[];
  createdAt: number;
  note?: string;
}

export interface RecommendedMenu {
  id: string;
  name: string;
  description: string;
  category: string;
  meals: {
    type: MealType;
    items: PlateItem[];
  }[];
  totalNutrition: {
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
  };
  image: string;
  tags: string[];
}

export interface UserProfile {
  age: number;
  gender: 'male' | 'female';
  height: number;
  weight: number;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';
  goal: 'lose' | 'maintain' | 'gain';
  allergies: string[];
  dislikes: string[];
}

export interface CustomNutritionGoals {
  enabled: boolean;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  sodium: number;
}

export interface NutritionGap {
  nutrient: 'calories' | 'protein' | 'fat' | 'carbs' | 'fiber' | 'sodium';
  label: string;
  current: number;
  target: number;
  deficit: number;
  percentage: number;
}

export interface RecommendedFood {
  food: FoodItem;
  reason: string;
  gapPercentage: number;
}

export interface DailyRecord {
  date: string;
  meals: Meal[];
  totalNutrition: {
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
    fiber: number;
    sodium: number;
  };
  status: NutritionStatus;
}

export interface RadarChartData {
  subject: string;
  A: number;
  fullMark: number;
}
