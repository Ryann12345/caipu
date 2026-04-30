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
} from './components';
import { foods, searchFoods, getFoodsByCategory } from './data/foods';
import { recommendedMenus } from './data/menus';
import { defaultNutritionGoals, defaultUserProfile, calculateNutritionGoals } from './data/defaults';
import { calculateMealNutrition, calculateTotalNutrition, calculateNutritionStatus, calculateVegetableServings, createDailyRecord } from './utils/nutrition';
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

const STORAGE_KEYS = {
  MEALS: 'diet-planner-meals',
  SAVED_MEALS: 'diet-planner-saved-meals',
  DAILY_RECORDS: 'diet-planner-daily-records',
  USER_PROFILE: 'diet-planner-user-profile',
  NUTRITION_GOALS: 'diet-planner-nutrition-goals',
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
          return JSON.parse(saved);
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

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedMenu, setSelectedMenu] = useState<string | null>(null);

  const [showAddFoodModal, setShowAddFoodModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<DailyRecord | null>(null);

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
    localStorage.setItem(STORAGE_KEYS.ACTIVE_MEAL_TYPE, activeMealType);
  }, [activeMealType]);

  const currentMeal = useMemo(() => 
    meals.find(m => m.type === activeMealType), 
    [meals]
  );

  const currentItems = currentMeal?.items || [];

  const filteredFoods = useMemo(() => {
    let result = foods;
    
    if (searchQuery) {
      result = searchFoods(searchQuery);
    }
    
    if (selectedCategory) {
      result = getFoodsByCategory(selectedCategory);
    }
    
    return result;
  }, [searchQuery, selectedCategory]);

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
      nutritionGoals
    ), 
    [totalNutrition, vegetableServings, nutritionGoals]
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

  const handleSaveToHistory = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    const record = createDailyRecord(today, meals, nutritionGoals);
    
    setDailyRecords(prev => {
      const existingIndex = prev.findIndex(r => r.date === today);
      if (existingIndex >= 0) {
        const newRecords = [...prev];
        newRecords[existingIndex] = record;
        return newRecords;
      }
      return [record, ...prev];
    });
  }, [meals, nutritionGoals]);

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
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-neutral-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-500" />
            今日餐盘
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveToHistory}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 text-primary-600
                rounded-lg text-sm font-medium hover:bg-primary-100 transition-colors"
            >
              <Save className="w-4 h-4" />
              保存记录
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600
                rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
            >
              <Download className="w-4 h-4" />
              生成报告
            </button>
          </div>
        </div>

        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {mealTypes.map((type) => {
            const meal = meals.find(m => m.type === type);
            const itemCount = meal?.items.length || 0;
            const mealNutrition = calculateMealNutrition(meal?.items || []);
            
            return (
              <button
                key={type}
                onClick={() => setActiveMealType(type)}
                className={`
                  flex-1 min-w-0 p-3 rounded-xl transition-all duration-200
                  ${activeMealType === type
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                  }
                `}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm">
                    {type === 'breakfast' && '🌅'}
                    {type === 'lunch' && '☀️'}
                    {type === 'dinner' && '🌙'}
                    {' '}{mealTypeNames[type]}
                  </span>
                  {itemCount > 0 && (
                    <span className={`
                      px-1.5 py-0.5 rounded-full text-xs font-medium
                      ${activeMealType === type ? 'bg-white/20 text-white' : 'bg-primary-100 text-primary-700'}
                    `}>
                      {itemCount} 种
                    </span>
                  )}
                </div>
                {itemCount > 0 && (
                  <p className={`text-xs ${activeMealType === type ? 'text-white/80' : 'text-neutral-400'}`}>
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
          <h3 className="text-base font-semibold text-neutral-800 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-500" />
            营养摄入概览
          </h3>
          <NutritionSummary
            calories={nutritionStatus.calories.current}
            protein={nutritionStatus.protein.current}
            fat={nutritionStatus.fat.current}
            carbs={nutritionStatus.carbs.current}
            fiber={nutritionStatus.fiber.current}
            sodium={nutritionStatus.sodium.current}
            targetCalories={nutritionGoals.calories}
            targetProtein={nutritionGoals.protein}
            targetFat={nutritionGoals.fat}
            targetCarbs={nutritionGoals.carbs}
            targetFiber={nutritionGoals.fiber}
            targetSodium={nutritionGoals.sodium}
            showWarnings={true}
          />
        </div>

        <div className="space-y-6">
          <NutritionRadar status={nutritionStatus} title="营养均衡度" />
          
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
        <h3 className="text-base font-semibold text-neutral-800 mb-4">当前营养目标</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <div className="p-3 bg-orange-50 rounded-xl text-center">
            <p className="text-2xl font-bold text-orange-600">{nutritionGoals.calories}</p>
            <p className="text-xs text-orange-500">热量 (kcal)</p>
          </div>
          <div className="p-3 bg-red-50 rounded-xl text-center">
            <p className="text-2xl font-bold text-red-600">{nutritionGoals.protein}g</p>
            <p className="text-xs text-red-500">蛋白质</p>
          </div>
          <div className="p-3 bg-yellow-50 rounded-xl text-center">
            <p className="text-2xl font-bold text-yellow-600">{nutritionGoals.fat}g</p>
            <p className="text-xs text-yellow-500">脂肪</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-xl text-center">
            <p className="text-2xl font-bold text-blue-600">{nutritionGoals.carbs}g</p>
            <p className="text-xs text-blue-500">碳水化合物</p>
          </div>
          <div className="p-3 bg-green-50 rounded-xl text-center">
            <p className="text-2xl font-bold text-green-600">{nutritionGoals.fiber}g</p>
            <p className="text-xs text-green-500">膳食纤维</p>
          </div>
          <div className="p-3 bg-purple-50 rounded-xl text-center">
            <p className="text-2xl font-bold text-purple-600">{nutritionGoals.sodium}mg</p>
            <p className="text-xs text-purple-500">钠</p>
          </div>
        </div>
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
    </div>
  );
}

export default App;
