import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plate,
  FoodCard,
  SearchAndFilter,
  RecommendedMenuCard,
  NutritionSummary,
  StatusIndicator,
  NutritionRadar,
  NutritionReport,
  FavoritesManager,
  HistoryManager,
  BMICalculator,
  GradientImage,
} from './components';
import { foods, searchFoods, getFoodsByCategory } from './data/foods';
import { recommendedMenus } from './data/menus';
import { defaultNutritionGoals, defaultUserProfile, calculateNutritionGoals } from './data/defaults';
import { 
  calculateMealNutrition, 
  calculateTotalNutrition, 
  calculateNutritionStatus, 
  calculateVegetableServings, 
  createDailyRecord,
  calculateNutritionGaps,
  recommendFoodsForGaps,
  getFilteredFoods,
} from './utils/nutrition';
import type {
  FoodItem,
  PlateItem,
  Meal,
  MealType,
  NutritionGoals,
  NutritionStatus,
  UserProfile,
  SavedMeal,
  RecommendedMenu,
  DailyRecord,
  CustomNutritionGoals,
  NutritionGap,
  RecommendedFood,
} from './types';
import {
  UtensilsCrossed,
  Heart,
  Calendar,
  User,
  ChefHat,
  Plus,
  X,
  ChevronRight,
  Sparkles,
  Trash2,
  Save,
  Download,
  Settings,
  AlertCircle,
  Lightbulb,
  Target,
  Ban,
} from 'lucide-react';

type TabType = 'planner' | 'favorites' | 'history' | 'profile' | 'report' | 'menus';

const mealTypes: MealType[] = ['breakfast', 'lunch', 'dinner'];

const isValidMealType = (type: unknown): type is MealType => {
  return typeof type === 'string' && mealTypes.includes(type as MealType);
};

const isValidMeal = (meal: unknown): meal is Meal => {
  if (typeof meal !== 'object' || meal === null) return false;
  const m = meal as Record<string, unknown>;
  return (
    typeof m.id === 'string' &&
    isValidMealType(m.type) &&
    typeof m.name === 'string' &&
    Array.isArray(m.items) &&
    typeof m.timestamp === 'number'
  );
};

const createDefaultMeals = (): Meal[] => {
  return mealTypes.map(type => ({
    id: `meal-${type}-${Date.now()}`,
    type,
    name: mealTypeNames[type],
    items: [],
    timestamp: Date.now(),
  }));
};

const mealTypeNames: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
};

const defaultCustomGoals: CustomNutritionGoals = {
  enabled: false,
  calories: 2000,
  protein: 60,
  fat: 67,
  carbs: 250,
  fiber: 25,
  sodium: 2300,
};

const STORAGE_KEYS = {
  MEALS: 'diet-planner-meals',
  SAVED_MEALS: 'diet-planner-saved-meals',
  DAILY_RECORDS: 'diet-planner-daily-records',
  USER_PROFILE: 'diet-planner-user-profile',
  NUTRITION_GOALS: 'diet-planner-nutrition-goals',
  CUSTOM_GOALS: 'diet-planner-custom-goals',
  ACTIVE_MEAL_TYPE: 'diet-planner-active-meal-type',
};

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('planner');
  const [activeMealType, setActiveMealType] = useState<MealType>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_MEAL_TYPE);
      if (saved && ['breakfast', 'lunch', 'dinner'].includes(saved)) {
        return saved as MealType;
      }
    }
    return 'breakfast';
  });

  const [meals, setMeals] = useState<Meal[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.MEALS);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length === 3) {
            const validMeals = parsed.filter(isValidMeal);
            if (validMeals.length === 3) {
              const types = new Set(validMeals.map(m => m.type));
              if (types.has('breakfast') && types.has('lunch') && types.has('dinner')) {
                return validMeals;
              }
            }
          }
        } catch (e) {
          console.error('Failed to parse saved meals', e);
        }
      }
    }
    return createDefaultMeals();
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return {
            ...defaultUserProfile,
            ...parsed,
            allergies: parsed.allergies || [],
            dislikes: parsed.dislikes || [],
          };
        } catch (e) {
          console.error('Failed to parse saved user profile', e);
        }
      }
    }
    return defaultUserProfile;
  });

  const [nutritionGoals, setNutritionGoals] = useState<NutritionGoals>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.NUTRITION_GOALS);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Failed to parse saved nutrition goals', e);
        }
      }
    }
    return defaultNutritionGoals;
  });

  const [savedMeals, setSavedMeals] = useState<SavedMeal[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.SAVED_MEALS);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Failed to parse saved meals', e);
        }
      }
    }
    return [];
  });

  const [dailyRecords, setDailyRecords] = useState<DailyRecord[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.DAILY_RECORDS);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Failed to parse saved daily records', e);
        }
      }
    }
    return [];
  });

  const [customGoals, setCustomGoals] = useState<CustomNutritionGoals>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_GOALS);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Failed to parse saved custom goals', e);
        }
      }
    }
    return defaultCustomGoals;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedMenu, setSelectedMenu] = useState<string | null>(null);

  const [showAddFoodModal, setShowAddFoodModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<DailyRecord | null>(null);
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateNote, setTemplateNote] = useState('');

  const [newAllergy, setNewAllergy] = useState('');
  const [newDislike, setNewDislike] = useState('');

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MEALS, JSON.stringify(meals));
  }, [meals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SAVED_MEALS, JSON.stringify(savedMeals));
  }, [savedMeals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DAILY_RECORDS, JSON.stringify(dailyRecords));
  }, [dailyRecords]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NUTRITION_GOALS, JSON.stringify(nutritionGoals));
  }, [nutritionGoals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_GOALS, JSON.stringify(customGoals));
  }, [customGoals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_MEAL_TYPE, activeMealType);
  }, [activeMealType]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
  }, []);

  const effectiveGoals = useMemo((): NutritionGoals => {
    if (customGoals.enabled) {
      return {
        calories: customGoals.calories,
        protein: customGoals.protein,
        fat: customGoals.fat,
        carbs: customGoals.carbs,
        fiber: customGoals.fiber,
        sodium: customGoals.sodium,
        vegetableServings: defaultNutritionGoals.vegetableServings,
      };
    }
    return nutritionGoals;
  }, [customGoals, nutritionGoals]);

  const currentMeal = useMemo(() => 
    meals.find(m => m.type === activeMealType), 
    [meals, activeMealType]
  );

  const currentItems = currentMeal?.items || [];

  const filteredFoods = useMemo(() => {
    let result = getFilteredFoods(userProfile);
    
    if (searchQuery) {
      result = result.filter(f => 
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    if (selectedCategory) {
      result = result.filter(f => f.category === selectedCategory);
    }
    
    return result;
  }, [searchQuery, selectedCategory, userProfile]);

  const restrictedFoods = useMemo(() => {
    return foods.filter(food => {
      const foodNameLower = food.name.toLowerCase();
      const foodTagsLower = food.tags.map(t => t.toLowerCase());
      
      if (userProfile.allergies) {
        for (const allergy of userProfile.allergies) {
          const allergyLower = allergy.toLowerCase();
          if (foodNameLower.includes(allergyLower) || 
              foodTagsLower.some(tag => tag.includes(allergyLower))) {
            return true;
          }
        }
      }
      
      if (userProfile.dislikes) {
        for (const dislike of userProfile.dislikes) {
          const dislikeLower = dislike.toLowerCase();
          if (foodNameLower.includes(dislikeLower) || 
              foodTagsLower.some(tag => tag.includes(dislikeLower))) {
            return true;
          }
        }
      }
      
      return false;
    });
  }, [userProfile]);

  const totalNutrition = useMemo(() => 
    calculateTotalNutrition(meals), 
    [meals]
  );

  const vegetableServings = useMemo(() => 
    calculateVegetableServings(meals.flatMap(m => m.items)), 
    [meals]
  );

  const nutritionStatus: NutritionStatus = useMemo(() => 
    calculateNutritionStatus(
      {
        ...totalNutrition,
        vegetableServings,
      },
      effectiveGoals
    ), 
    [totalNutrition, vegetableServings, effectiveGoals]
  );

  const nutritionGaps: NutritionGap[] = useMemo(() => 
    calculateNutritionGaps(nutritionStatus), 
    [nutritionStatus]
  );

  const recommendedFoods: RecommendedFood[] = useMemo(() => 
    recommendFoodsForGaps(nutritionGaps, userProfile, 6), 
    [nutritionGaps, userProfile]
  );

  const handleAddFood = useCallback((food: FoodItem) => {
    const plateItem: PlateItem = {
      id: `plate-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      foodItem: food,
      quantity: 1,
    };

    setMeals(prev => prev.map(meal => 
      meal.type === activeMealType
        ? { ...meal, items: [...meal.items, plateItem] }
        : meal
    ));
  }, [activeMealType]);

  const handleRemoveItem = useCallback((plateItemId: string) => {
    setMeals(prev => prev.map(meal => 
      meal.type === activeMealType
        ? { ...meal, items: meal.items.filter(item => item.id !== plateItemId) }
        : meal
    ));
  }, [activeMealType]);

  const handleUpdateQuantity = useCallback((plateItemId: string, quantity: number) => {
    setMeals(prev => prev.map(meal => 
      meal.type === activeMealType
        ? { 
            ...meal, 
            items: meal.items.map(item => 
              item.id === plateItemId ? { ...item, quantity } : item
            ) 
          }
        : meal
    ));
  }, [activeMealType]);

  const handleReorderItems = useCallback((newItems: PlateItem[]) => {
    setMeals(prev => prev.map(meal => 
      meal.type === activeMealType
        ? { ...meal, items: newItems }
        : meal
    ));
  }, [activeMealType]);

  const handleClearMeal = useCallback(() => {
    setMeals(prev => prev.map(meal => 
      meal.type === activeMealType
        ? { ...meal, items: [] }
        : meal
    ));
  }, [activeMealType]);

  const handleSelectMenu = useCallback((menu: RecommendedMenu) => {
    const newMeals = mealTypes.map(type => {
      const menuMeal = menu.meals.find(m => m.type === type);
      return {
        id: `meal-${type}-${Date.now()}`,
        type,
        name: mealTypeNames[type],
        items: menuMeal?.items.map(item => ({
          ...item,
          id: `plate-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        })) || [],
        timestamp: Date.now(),
      };
    });
    
    setMeals(newMeals);
    setSelectedMenu(menu.id);
    setActiveTab('planner');
  }, []);

  const handleSaveMeal = useCallback((name: string, type: MealType, items: PlateItem[], note?: string) => {
    const savedMeal: SavedMeal = {
      id: `saved-${Date.now()}`,
      name,
      type,
      items: items.map(item => ({ ...item })),
      createdAt: Date.now(),
      note,
    };
    
    setSavedMeals(prev => [savedMeal, ...prev]);
  }, []);

  const handleLoadSavedMeal = useCallback((savedMeal: SavedMeal) => {
    const newItems = savedMeal.items.map(item => ({
      ...item,
      id: `plate-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    }));
    
    setMeals(prev => prev.map(meal => 
      meal.type === savedMeal.type
        ? { ...meal, items: newItems }
        : meal
    ));
    
    setActiveMealType(savedMeal.type);
    setActiveTab('planner');
  }, []);

  const handleDeleteSavedMeal = useCallback((id: string) => {
    setSavedMeals(prev => prev.filter(meal => meal.id !== id));
  }, []);

  const handleProfileUpdate = useCallback((profile: UserProfile) => {
    setUserProfile(profile);
    const newGoals = calculateNutritionGoals(profile);
    setNutritionGoals(newGoals);
  }, []);

  const handleUpdateCustomGoals = useCallback((goals: Partial<CustomNutritionGoals>) => {
    setCustomGoals(prev => ({ ...prev, ...goals }));
  }, []);

  const handleAddAllergy = useCallback((allergy: string) => {
    const trimmed = allergy.trim();
    if (!trimmed) {
      showToast('请输入食材名称', 'error');
      return;
    }
    
    setUserProfile(prev => {
      if (prev.allergies.includes(trimmed)) {
        showToast('该食材已在过敏列表中', 'info');
        return prev;
      }
      showToast(`已添加 "${trimmed}" 到过敏列表`, 'success');
      return {
        ...prev,
        allergies: [...prev.allergies, trimmed]
      };
    });
  }, [showToast]);

  const handleRemoveAllergy = useCallback((allergy: string) => {
    setUserProfile(prev => ({
      ...prev,
      allergies: prev.allergies.filter(a => a !== allergy)
    }));
    showToast(`已移除 "${allergy}"`, 'success');
  }, [showToast]);

  const handleAddDislike = useCallback((dislike: string) => {
    const trimmed = dislike.trim();
    if (!trimmed) {
      showToast('请输入食材名称', 'error');
      return;
    }
    
    setUserProfile(prev => {
      if (prev.dislikes.includes(trimmed)) {
        showToast('该食材已在忌口列表中', 'info');
        return prev;
      }
      showToast(`已添加 "${trimmed}" 到忌口列表`, 'success');
      return {
        ...prev,
        dislikes: [...prev.dislikes, trimmed]
      };
    });
  }, [showToast]);

  const handleRemoveDislike = useCallback((dislike: string) => {
    setUserProfile(prev => ({
      ...prev,
      dislikes: prev.dislikes.filter(d => d !== dislike)
    }));
    showToast(`已移除 "${dislike}"`, 'success');
  }, [showToast]);

  const handleSaveTemplate = useCallback(() => {
    if (!templateName.trim() || currentItems.length === 0) {
      showToast('请输入模板名称并确保餐中有食材', 'error');
      return;
    }
    
    const savedMeal: SavedMeal = {
      id: `saved-${Date.now()}`,
      name: templateName.trim(),
      type: activeMealType,
      items: currentItems.map(item => ({ ...item })),
      createdAt: Date.now(),
      note: templateNote.trim() || undefined,
    };
    
    setSavedMeals(prev => [savedMeal, ...prev]);
    setShowSaveTemplateModal(false);
    setTemplateName('');
    setTemplateNote('');
    showToast('模板保存成功！', 'success');
  }, [templateName, currentItems, activeMealType, templateNote, showToast]);

  const handleSaveToHistory = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    const record = createDailyRecord(today, meals, effectiveGoals);
    
    setDailyRecords(prev => {
      const existingIndex = prev.findIndex(r => r.date === today);
      if (existingIndex >= 0) {
        const newRecords = [...prev];
        newRecords[existingIndex] = record;
        showToast('今日记录已更新！', 'success');
        return newRecords;
      }
      showToast('记录保存成功！', 'success');
      return [record, ...prev];
    });
  }, [meals, effectiveGoals, showToast]);

  const handleSelectRecord = useCallback((record: DailyRecord) => {
    setSelectedRecord(record);
  }, []);

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'planner', label: '饮食规划', icon: <UtensilsCrossed className="w-5 h-5" /> },
    { id: 'menus', label: '推荐菜单', icon: <ChefHat className="w-5 h-5" /> },
    { id: 'favorites', label: '我的收藏', icon: <Heart className="w-5 h-5" /> },
    { id: 'history', label: '历史记录', icon: <Calendar className="w-5 h-5" /> },
    { id: 'profile', label: '个人中心', icon: <User className="w-5 h-5" /> },
  ];

  const renderPlannerTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 shadow-card">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h2 className="text-lg font-semibold text-neutral-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-500" />
            今日餐盘
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            {currentItems.length > 0 && (
              <button
                onClick={() => {
                  setTemplateName(`我的${mealTypeNames[activeMealType]}模板`);
                  setShowSaveTemplateModal(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary-50 text-secondary-600
                  rounded-lg text-sm font-medium hover:bg-secondary-100 transition-colors whitespace-nowrap"
              >
                <Save className="w-4 h-4" />
                保存为模板
              </button>
            )}
            <button
              onClick={handleSaveToHistory}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 text-primary-600
                rounded-lg text-sm font-medium hover:bg-primary-100 transition-colors whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              保存记录
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600
                rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              生成报告
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          {mealTypes.map((type) => {
            const meal = meals.find(m => m.type === type);
            const itemCount = meal?.items.length || 0;
            const mealNutrition = calculateMealNutrition(meal?.items || []);
            
            return (
              <button
                key={type}
                onClick={() => setActiveMealType(type)}
                className={`
                  p-3 rounded-xl transition-all duration-200 text-left
                  ${activeMealType === type
                    ? 'bg-primary-500 text-white shadow-md ring-2 ring-primary-300'
                    : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                  }
                `}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm truncate">
                    {type === 'breakfast' && '🌅'}
                    {type === 'lunch' && '☀️'}
                    {type === 'dinner' && '🌙'}
                    {' '}{mealTypeNames[type]}
                  </span>
                  {itemCount > 0 && (
                    <span className={`
                      px-1.5 py-0.5 rounded-full text-xs font-medium flex-shrink-0
                      ${activeMealType === type ? 'bg-white/20 text-white' : 'bg-primary-100 text-primary-700'}
                    `}>
                      {itemCount}
                    </span>
                  )}
                </div>
                {itemCount > 0 && (
                  <p className={`text-xs truncate ${activeMealType === type ? 'text-white/80' : 'text-neutral-400'}`}>
                    {Math.round(mealNutrition.calories)} kcal
                  </p>
                )}
              </button>
            );
          })}
        </div>

        <Plate
          type={activeMealType}
          items={currentItems}
          onRemoveItem={handleRemoveItem}
          onUpdateQuantity={handleUpdateQuantity}
          onReorderItems={handleReorderItems}
          onAddFood={() => setShowAddFoodModal(true)}
        />

        {currentItems.length > 0 && (
          <div className="flex justify-end mt-3">
            <button
              onClick={handleClearMeal}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-danger-600
                hover:bg-danger-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              清空当前餐
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-neutral-800 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary-500" />
              营养摄入概览
            </h3>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
                📊 全日总和
              </span>
              {customGoals.enabled && (
                <span className="px-2 py-0.5 bg-warning-100 text-warning-700 rounded-full text-xs font-medium">
                  ⚙️ 自定义目标
                </span>
              )}
            </div>
          </div>
          <NutritionSummary
            calories={nutritionStatus.calories.current}
            protein={nutritionStatus.protein.current}
            fat={nutritionStatus.fat.current}
            carbs={nutritionStatus.carbs.current}
            fiber={nutritionStatus.fiber.current}
            sodium={nutritionStatus.sodium.current}
            targetCalories={effectiveGoals.calories}
            targetProtein={effectiveGoals.protein}
            targetFat={effectiveGoals.fat}
            targetCarbs={effectiveGoals.carbs}
            targetFiber={effectiveGoals.fiber}
            targetSodium={effectiveGoals.sodium}
            showWarnings={true}
          />
        </div>

        <div className="space-y-6">
          <NutritionRadar status={nutritionStatus} title="营养均衡度 (全日)" />
          
          <div className="bg-white rounded-2xl p-5 shadow-card">
            <h3 className="text-base font-semibold text-neutral-800 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary-500" />
              饮食状态评估
            </h3>
            <StatusIndicator 
              status={nutritionStatus} 
              plateItems={meals.flatMap(m => m.items)} 
            />
          </div>
        </div>
      </div>

      {nutritionGaps.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-neutral-800 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-warning-500" />
              营养缺口分析
            </h3>
            <span className="px-2 py-0.5 bg-warning-100 text-warning-700 rounded-full text-xs font-medium">
              推荐补充
            </span>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
            {nutritionGaps.map((gap, index) => (
              <div key={index} className="p-3 bg-warning-50 rounded-xl border border-warning-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm text-warning-800">{gap.label}</span>
                  <span className="text-xs font-semibold text-warning-600">
                    {Math.round(gap.percentage)}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-warning-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-warning-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(gap.percentage, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-warning-600 mt-1">
                  还差 {Math.round(gap.deficit)}
                  {gap.nutrient === 'calories' ? ' kcal' : gap.nutrient === 'sodium' ? ' mg' : 'g'}
                </p>
              </div>
            ))}
          </div>

          {recommendedFoods.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-neutral-700 mb-3">推荐补充食材</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {recommendedFoods.map((rec, index) => (
                  <div 
                    key={index} 
                    className="group cursor-pointer"
                    onClick={() => handleAddFood(rec.food)}
                  >
                    <div className="relative rounded-xl overflow-hidden border border-neutral-200 hover:border-primary-300 transition-all duration-200 hover:shadow-md">
                      <GradientImage category={rec.food.category} name={rec.food.name} image={rec.food.image} size="xl" />
                      <div className="absolute top-2 right-2 px-2 py-0.5 bg-primary-500 text-white text-xs rounded-full font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        + 添加
                      </div>
                    </div>
                    <p className="text-sm font-medium text-neutral-800 mt-2 truncate">{rec.food.name}</p>
                    <p className="text-xs text-neutral-500">{rec.reason}</p>
                    <p className="text-xs text-primary-600 font-medium">{rec.food.calories} kcal</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {restrictedFoods.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-neutral-800 flex items-center gap-2">
              <Ban className="w-5 h-5 text-danger-500" />
              已排除食材
            </h3>
            <button
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700"
            >
              <Settings className="w-3.5 h-3.5" />
              管理排除列表
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {restrictedFoods.slice(0, 10).map((food, index) => (
              <span 
                key={index} 
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-danger-50 text-danger-700 rounded-full text-xs border border-danger-200"
              >
                <AlertCircle className="w-3 h-3" />
                {food.name}
              </span>
            ))}
            {restrictedFoods.length > 10 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-neutral-100 text-neutral-500 rounded-full text-xs">
                +{restrictedFoods.length - 10} 种
              </span>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl p-5 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-neutral-800 flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-primary-500" />
            食材库
          </h3>
          <button
            onClick={() => setShowAddFoodModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 text-primary-600
              rounded-lg text-sm font-medium hover:bg-primary-100 transition-colors"
          >
            <Plus className="w-4 h-4" />
            浏览更多
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {filteredFoods.slice(0, 10).map((food) => (
            <FoodCard
              key={food.id}
              food={food}
              onAdd={handleAddFood}
            />
          ))}
        </div>
      </div>
    </div>
  );

  const renderMenusTab = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl p-6 text-white">
        <h2 className="text-xl font-bold mb-2">推荐菜单</h2>
        <p className="text-primary-100 text-sm">
          精心设计的健康菜单，一键选用，轻松搭配一日三餐
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {recommendedMenus.map((menu, index) => (
          <RecommendedMenuCard
            key={menu.id}
            menu={menu}
            menuIndex={index}
            onSelect={handleSelectMenu}
            isSelected={selectedMenu === menu.id}
          />
        ))}
      </div>
    </div>
  );

  const renderFavoritesTab = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-secondary-500 to-secondary-700 rounded-2xl p-6 text-white">
        <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
          <Heart className="w-6 h-6" />
          我的收藏
        </h2>
        <p className="text-secondary-100 text-sm">
          收藏您喜爱的饮食组合，下次一键使用
        </p>
      </div>

      <FavoritesManager
        savedMeals={savedMeals}
        onLoadMeal={handleLoadSavedMeal}
        onDeleteMeal={handleDeleteSavedMeal}
        onSaveMeal={handleSaveMeal}
        currentItems={currentItems}
        currentMealType={activeMealType}
      />
    </div>
  );

  const renderHistoryTab = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl p-6 text-white">
        <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
          <Calendar className="w-6 h-6" />
          历史记录
        </h2>
        <p className="text-blue-100 text-sm">
          查看您的饮食历史记录，追踪营养趋势
        </p>
      </div>

      {selectedRecord ? (
        <div className="space-y-4">
          <button
            onClick={() => setSelectedRecord(null)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-neutral-600
              hover:bg-neutral-100 rounded-lg transition-colors w-fit"
          >
            <ChevronRight className="w-4 h-4 rotate-180" />
            返回历史列表
          </button>
          <NutritionReport
            date={selectedRecord.date}
            meals={selectedRecord.meals}
            status={selectedRecord.status}
            goals={nutritionGoals}
          />
        </div>
      ) : (
        <HistoryManager
          records={dailyRecords}
          onSelectRecord={handleSelectRecord}
        />
      )}
    </div>
  );

  const renderProfileTab = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl p-6 text-white">
        <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
          <User className="w-6 h-6" />
          个人中心
        </h2>
        <p className="text-purple-100 text-sm">
          设置个人信息，获取个性化的营养目标推荐
        </p>
      </div>

      <BMICalculator
        onProfileUpdate={handleProfileUpdate}
        initialProfile={userProfile}
      />

      <div className="bg-white rounded-2xl p-5 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-neutral-800 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary-500" />
            营养目标设置
          </h3>
          <button
            onClick={() => handleUpdateCustomGoals({ enabled: !customGoals.enabled })}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
              ${customGoals.enabled 
                ? 'bg-primary-500 text-white' 
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
          >
            <Settings className="w-4 h-4" />
            {customGoals.enabled ? '使用自定义目标' : '使用自动计算'}
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
          <div className="p-3 bg-orange-50 rounded-xl text-center">
            <p className="text-2xl font-bold text-orange-600">{effectiveGoals.calories}</p>
            <p className="text-xs text-orange-500">热量 (kcal)</p>
          </div>
          <div className="p-3 bg-red-50 rounded-xl text-center">
            <p className="text-2xl font-bold text-red-600">{effectiveGoals.protein}g</p>
            <p className="text-xs text-red-500">蛋白质</p>
          </div>
          <div className="p-3 bg-yellow-50 rounded-xl text-center">
            <p className="text-2xl font-bold text-yellow-600">{effectiveGoals.fat}g</p>
            <p className="text-xs text-yellow-500">脂肪</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-xl text-center">
            <p className="text-2xl font-bold text-blue-600">{effectiveGoals.carbs}g</p>
            <p className="text-xs text-blue-500">碳水化合物</p>
          </div>
          <div className="p-3 bg-green-50 rounded-xl text-center">
            <p className="text-2xl font-bold text-green-600">{effectiveGoals.fiber}g</p>
            <p className="text-xs text-green-500">膳食纤维</p>
          </div>
          <div className="p-3 bg-purple-50 rounded-xl text-center">
            <p className="text-2xl font-bold text-purple-600">{effectiveGoals.sodium}mg</p>
            <p className="text-xs text-purple-500">钠</p>
          </div>
        </div>

        {customGoals.enabled && (
          <div className="p-4 bg-primary-50 rounded-xl border border-primary-200">
            <h4 className="text-sm font-medium text-primary-800 mb-3">自定义目标值</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-neutral-600 mb-1">热量 (kcal)</label>
                <input
                  type="number"
                  value={customGoals.calories}
                  onChange={(e) => handleUpdateCustomGoals({ calories: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 mb-1">蛋白质 (g)</label>
                <input
                  type="number"
                  value={customGoals.protein}
                  onChange={(e) => handleUpdateCustomGoals({ protein: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 mb-1">脂肪 (g)</label>
                <input
                  type="number"
                  value={customGoals.fat}
                  onChange={(e) => handleUpdateCustomGoals({ fat: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 mb-1">碳水 (g)</label>
                <input
                  type="number"
                  value={customGoals.carbs}
                  onChange={(e) => handleUpdateCustomGoals({ carbs: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 mb-1">膳食纤维 (g)</label>
                <input
                  type="number"
                  value={customGoals.fiber}
                  onChange={(e) => handleUpdateCustomGoals({ fiber: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 mb-1">钠 (mg)</label>
                <input
                  type="number"
                  value={customGoals.sodium}
                  onChange={(e) => handleUpdateCustomGoals({ sodium: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-card">
        <h3 className="text-base font-semibold text-neutral-800 mb-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-danger-500" />
          过敏食材
        </h3>
        <p className="text-sm text-neutral-500 mb-3">添加您过敏的食材，这些食材将从推荐列表中排除</p>
        
        <div className="flex items-center gap-2 mb-3">
          <input
            type="text"
            value={newAllergy}
            onChange={(e) => setNewAllergy(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newAllergy.trim()) {
                handleAddAllergy(newAllergy);
                setNewAllergy('');
              }
            }}
            placeholder="输入过敏食材名称，如：海鲜、牛奶"
            className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-danger-500/20"
          />
          <button
            onClick={() => {
              if (newAllergy.trim()) {
                handleAddAllergy(newAllergy);
                setNewAllergy('');
              }
            }}
            disabled={!newAllergy.trim()}
            className="px-4 py-2 bg-danger-500 text-white rounded-lg text-sm font-medium hover:bg-danger-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            添加
          </button>
        </div>

        {userProfile.allergies && userProfile.allergies.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {userProfile.allergies.map((allergy, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-danger-50 text-danger-700 rounded-full text-sm border border-danger-200"
              >
                {allergy}
                <button
                  onClick={() => handleRemoveAllergy(allergy)}
                  className="hover:text-danger-900 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-400">暂无过敏食材设置</p>
        )}
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-card">
        <h3 className="text-base font-semibold text-neutral-800 mb-4 flex items-center gap-2">
          <Ban className="w-5 h-5 text-warning-500" />
          忌口食材
        </h3>
        <p className="text-sm text-neutral-500 mb-3">添加您不喜欢吃的食材，这些食材将从推荐列表中排除</p>
        
        <div className="flex items-center gap-2 mb-3">
          <input
            type="text"
            value={newDislike}
            onChange={(e) => setNewDislike(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newDislike.trim()) {
                handleAddDislike(newDislike);
                setNewDislike('');
              }
            }}
            placeholder="输入忌口食材名称，如：香菜、苦瓜"
            className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-warning-500/20"
          />
          <button
            onClick={() => {
              if (newDislike.trim()) {
                handleAddDislike(newDislike);
                setNewDislike('');
              }
            }}
            disabled={!newDislike.trim()}
            className="px-4 py-2 bg-warning-500 text-white rounded-lg text-sm font-medium hover:bg-warning-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            添加
          </button>
        </div>

        {userProfile.dislikes && userProfile.dislikes.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {userProfile.dislikes.map((dislike, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-warning-50 text-warning-700 rounded-full text-sm border border-warning-200"
              >
                {dislike}
                <button
                  onClick={() => handleRemoveDislike(dislike)}
                  className="hover:text-warning-900 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-400">暂无忌口食材设置</p>
        )}
      </div>
    </div>
  );

  const renderReportTab = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setActiveTab('planner')}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-neutral-600
            hover:bg-neutral-100 rounded-lg transition-colors"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          返回规划
        </button>
      </div>

      <NutritionReport
        date={new Date().toISOString().split('T')[0]}
        meals={meals}
        status={nutritionStatus}
        goals={nutritionGoals}
        dailyRecords={dailyRecords}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-sm">
                <UtensilsCrossed className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-neutral-800">健康饮食规划</h1>
                <p className="text-xs text-neutral-500">Health Diet Planner</p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium
                    transition-all duration-200
                    ${activeTab === tab.id
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-neutral-600 hover:bg-neutral-100'
                    }
                  `}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-t border-neutral-200">
        <div className="flex items-center justify-around py-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-xs font-medium
                transition-all duration-200
                ${activeTab === tab.id
                  ? 'text-primary-600'
                  : 'text-neutral-500'
                }
              `}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6 pb-24 md:pb-6">
        {activeTab === 'planner' && renderPlannerTab()}
        {activeTab === 'menus' && renderMenusTab()}
        {activeTab === 'favorites' && renderFavoritesTab()}
        {activeTab === 'history' && renderHistoryTab()}
        {activeTab === 'profile' && renderProfileTab()}
        {activeTab === 'report' && renderReportTab()}
      </main>

      {showAddFoodModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-bounce-in">
            <div className="flex items-center justify-between p-4 border-b border-neutral-100 flex-shrink-0">
              <div className="flex items-center gap-3">
                <h3 className="font-semibold text-neutral-800 text-lg flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary-500" />
                  添加食材到 {mealTypeNames[activeMealType]}
                </h3>
                {currentItems.length > 0 && (
                  <span className="px-2.5 py-0.5 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
                    已添加 {currentItems.length} 种
                  </span>
                )}
              </div>
              <button
                onClick={() => setShowAddFoodModal(false)}
                className="p-1.5 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-neutral-500" />
              </button>
            </div>

            <div className="p-4 border-b border-neutral-100 flex-shrink-0">
              <SearchAndFilter
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
              />
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {filteredFoods.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {filteredFoods.map((food) => (
                    <FoodCard
                      key={food.id}
                      food={food}
                      onAdd={(f) => {
                        handleAddFood(f);
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-neutral-500">未找到匹配的食材</p>
                  <p className="text-sm text-neutral-400 mt-1">尝试其他搜索词或分类</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-neutral-100 flex-shrink-0">
              <button
                onClick={() => setShowAddFoodModal(false)}
                className={`
                  w-full py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${currentItems.length > 0
                    ? 'bg-gradient-primary text-white shadow-sm hover:shadow-md'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }
                `}
              >
                {currentItems.length > 0 
                  ? `✓ 完成添加 (${currentItems.length} 种)` 
                  : '完成添加'
                }
              </button>
            </div>
          </div>
        </div>
      )}

      {showSaveTemplateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-bounce-in">
            <div className="flex items-center justify-between p-4 border-b border-neutral-100">
              <h3 className="font-semibold text-neutral-800 text-lg flex items-center gap-2">
                <Save className="w-5 h-5 text-primary-500" />
                保存为模板
              </h3>
              <button
                onClick={() => setShowSaveTemplateModal(false)}
                className="p-1.5 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-neutral-500" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  模板名称
                </label>
                <input
                  type="text"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="例如：减脂早餐、健身午餐"
                  className="w-full px-3 py-2.5 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  备注 (可选)
                </label>
                <textarea
                  value={templateNote}
                  onChange={(e) => setTemplateNote(e.target.value)}
                  placeholder="记录这个模板的特点..."
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 resize-none"
                />
              </div>

              <div className="p-3 bg-neutral-50 rounded-xl">
                <p className="text-xs font-medium text-neutral-600 mb-2">当前餐包含 {currentItems.length} 种食材：</p>
                <div className="flex flex-wrap gap-1.5">
                  {currentItems.slice(0, 5).map((item, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-0.5 bg-white text-neutral-600 rounded-full text-xs border border-neutral-200"
                    >
                      {item.foodItem.name} × {item.quantity}
                    </span>
                  ))}
                  {currentItems.length > 5 && (
                    <span className="inline-flex items-center px-2 py-0.5 bg-white text-neutral-500 rounded-full text-xs border border-neutral-200">
                      +{currentItems.length - 5} 种
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-neutral-100 flex items-center gap-3">
              <button
                onClick={() => setShowSaveTemplateModal(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSaveTemplate}
                disabled={!templateName.trim() || currentItems.length === 0}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors
                  ${templateName.trim() && currentItems.length > 0
                    ? 'bg-gradient-primary text-white shadow-sm hover:shadow-md'
                    : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                  }`}
              >
                保存模板
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`
          fixed top-20 left-1/2 -translate-x-1/2 z-50
          px-6 py-3 rounded-xl shadow-lg flex items-center gap-3
          animate-bounce-in
          ${toast.type === 'success' ? 'bg-green-500 text-white' : ''}
          ${toast.type === 'error' ? 'bg-red-500 text-white' : ''}
          ${toast.type === 'info' ? 'bg-blue-500 text-white' : ''}
        `}>
          {toast.type === 'success' && <span className="text-lg">✓</span>}
          {toast.type === 'error' && <span className="text-lg">✕</span>}
          {toast.type === 'info' && <span className="text-lg">ℹ</span>}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default App;
