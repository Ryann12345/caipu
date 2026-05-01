import { NutritionGoals, UserProfile } from '@/types';

export const defaultNutritionGoals: NutritionGoals = {
  calories: 2000,
  protein: 60,
  fat: 67,
  carbs: 250,
  fiber: 25,
  sodium: 2300,
  vegetableServings: 5,
};

export const calculateBMR = (profile: UserProfile): number => {
  if (profile.gender === 'male') {
    return 88.362 + (13.397 * profile.weight) + (4.799 * profile.height) - (5.677 * profile.age);
  } else {
    return 447.593 + (9.247 * profile.weight) + (3.098 * profile.height) - (4.330 * profile.age);
  }
};

export const calculateTDEE = (profile: UserProfile): number => {
  const bmr = calculateBMR(profile);
  
  const activityMultipliers: Record<UserProfile['activityLevel'], number> = {
    'sedentary': 1.2,
    'light': 1.375,
    'moderate': 1.55,
    'active': 1.725,
    'very-active': 1.9,
  };
  
  return bmr * activityMultipliers[profile.activityLevel];
};

export const calculateNutritionGoals = (profile: UserProfile): NutritionGoals => {
  const tdee = calculateTDEE(profile);
  
  let targetCalories = tdee;
  
  switch (profile.goal) {
    case 'lose':
      targetCalories = tdee * 0.85;
      break;
    case 'gain':
      targetCalories = tdee * 1.1;
      break;
    case 'maintain':
    default:
      break;
  }
  
  const proteinPerKg = profile.goal === 'gain' ? 2.2 : profile.goal === 'lose' ? 1.8 : 1.6;
  const protein = profile.weight * proteinPerKg;
  
  const fatCalories = targetCalories * 0.25;
  const fat = fatCalories / 9;
  
  const proteinCalories = protein * 4;
  const carbsCalories = targetCalories - proteinCalories - fatCalories;
  const carbs = carbsCalories / 4;
  
  return {
    calories: Math.round(targetCalories),
    protein: Math.round(protein * 10) / 10,
    fat: Math.round(fat * 10) / 10,
    carbs: Math.round(carbs * 10) / 10,
    fiber: 25,
    sodium: 2300,
    vegetableServings: 5,
  };
};

export const calculateBMI = (height: number, weight: number): number => {
  const heightInMeters = height / 100;
  return weight / (heightInMeters * heightInMeters);
};

export const getBMICategory = (bmi: number): {
  category: string;
  color: string;
  description: string;
} => {
  if (bmi < 18.5) {
    return {
      category: '体重过轻',
      color: 'text-blue-500',
      description: '您的体重低于正常范围，建议适当增加营养摄入。',
    };
  } else if (bmi < 24) {
    return {
      category: '正常体重',
      color: 'text-primary-500',
      description: '您的体重处于正常范围，继续保持健康的生活方式！',
    };
  } else if (bmi < 28) {
    return {
      category: '超重',
      color: 'text-warning-500',
      description: '您的体重略高于正常范围，建议适当控制饮食并增加运动。',
    };
  } else {
    return {
      category: '肥胖',
      color: 'text-danger-500',
      description: '您的体重超出正常范围较多，建议咨询专业医生或营养师。',
    };
  }
};

export const defaultUserProfile: UserProfile = {
  age: 30,
  gender: 'male',
  height: 175,
  weight: 70,
  activityLevel: 'moderate',
  goal: 'maintain',
  allergies: [],
  dislikes: [],
};

export const activityLevelDescriptions: Record<UserProfile['activityLevel'], { label: string; description: string }> = {
  'sedentary': {
    label: '久坐',
    description: '几乎没有运动，日常活动仅限于基本生活起居',
  },
  'light': {
    label: '轻度活动',
    description: '每周1-3次轻运动，如散步、瑜伽',
  },
  'moderate': {
    label: '中度活动',
    description: '每周3-5次中等强度运动，如慢跑、游泳',
  },
  'active': {
    label: '高度活动',
    description: '每周6-7次高强度运动，如有氧训练、力量训练',
  },
  'very-active': {
    label: '极高活动',
    description: '非常高强度的运动或体力劳动，如专业运动员',
  },
};

export const goalDescriptions: Record<UserProfile['goal'], { label: string; description: string }> = {
  'lose': {
    label: '减脂',
    description: '适当减少热量摄入，创造温和的热量缺口',
  },
  'maintain': {
    label: '维持',
    description: '保持当前体重，热量摄入与消耗平衡',
  },
  'gain': {
    label: '增肌',
    description: '适当增加热量摄入，支持肌肉生长',
  },
};
