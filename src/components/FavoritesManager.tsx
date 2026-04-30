import { SavedMeal, MealType, PlateItem } from '@/types';
import { GradientImage } from './GradientImage';
import { Heart, Trash2, Clock, Flame, Plus, X, Edit2 } from 'lucide-react';
import { useState } from 'react';

interface FavoritesManagerProps {
  savedMeals: SavedMeal[];
  onLoadMeal: (meal: SavedMeal) => void;
  onDeleteMeal: (id: string) => void;
  onSaveMeal?: (name: string, type: MealType, items: PlateItem[], note?: string) => void;
  currentItems?: PlateItem[];
  currentMealType?: MealType;
}

const mealTypeNames: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
};

export const FavoritesManager: React.FC<FavoritesManagerProps> = ({
  savedMeals,
  onLoadMeal,
  onDeleteMeal,
  onSaveMeal,
  currentItems,
  currentMealType,
}) => {
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saveNote, setSaveNote] = useState('');

  const handleSave = () => {
    if (saveName.trim() && currentItems && currentItems.length > 0 && currentMealType) {
      onSaveMeal?.(saveName.trim(), currentMealType, currentItems, saveNote.trim() || undefined);
      setSaveName('');
      setSaveNote('');
      setShowSaveModal(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const groupedMeals = {
    breakfast: savedMeals.filter(m => m.type === 'breakfast'),
    lunch: savedMeals.filter(m => m.type === 'lunch'),
    dinner: savedMeals.filter(m => m.type === 'dinner'),
  };

  return (
    <div className="space-y-4">
      {currentItems && currentItems.length > 0 && onSaveMeal && (
        <div className="bg-white rounded-2xl p-4 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-neutral-800 flex items-center gap-2">
                <Heart className="w-5 h-5 text-secondary-500" />
                收藏当前组合
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                当前 {currentItems.length} 种食材可保存为收藏
              </p>
            </div>
            <button
              onClick={() => setShowSaveModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-secondary text-white
                rounded-xl text-sm font-medium shadow-sm hover:shadow-md transition-all
                active:scale-98"
            >
              <Heart className="w-4 h-4" />
              保存组合
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {(Object.entries(groupedMeals) as [MealType, SavedMeal[]][]).map(([type, meals]) => {
          if (meals.length === 0) return null;
          
          return (
            <div key={type} className="bg-white rounded-2xl p-4 shadow-card">
              <h3 className="font-medium text-neutral-800 mb-3 flex items-center gap-2">
                {type === 'breakfast' && '🌅'}
                {type === 'lunch' && '☀️'}
                {type === 'dinner' && '🌙'}
                {mealTypeNames[type]}收藏 ({meals.length})
              </h3>
              
              <div className="space-y-2">
                {meals.map((meal) => {
                  const totalCalories = meal.items.reduce(
                    (sum, item) => sum + item.foodItem.calories * item.quantity,
                    0
                  );
                  
                  return (
                    <div
                      key={meal.id}
                      className="flex items-center gap-3 p-3 bg-neutral-50 rounded-xl
                        hover:bg-neutral-100 transition-colors group"
                    >
                      <div className="flex -space-x-2">
                        {meal.items.slice(0, 3).map((item, index) => (
                          <div
                            key={index}
                            className="w-8 h-8 rounded-full border-2 border-white overflow-hidden"
                          >
                            <GradientImage
                              category={item.foodItem.category}
                              size="sm"
                              className="w-full h-full"
                            />
                          </div>
                        ))}
                        {meal.items.length > 3 && (
                          <div className="w-8 h-8 rounded-full border-2 border-white bg-neutral-200
                            flex items-center justify-center text-xs font-medium text-neutral-600">
                            +{meal.items.length - 3}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-neutral-800 text-sm truncate">
                          {meal.name}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-neutral-500">
                          <span className="flex items-center gap-1">
                            <Flame className="w-3 h-3 text-orange-500" />
                            {Math.round(totalCalories)} kcal
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(meal.createdAt)}
                          </span>
                        </div>
                        {meal.note && (
                          <p className="text-xs text-neutral-400 mt-0.5 truncate">
                            {meal.note}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onLoadMeal(meal)}
                          className="p-2 rounded-lg bg-primary-50 text-primary-600 hover:bg-primary-100
                            transition-colors"
                          title="使用此组合"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteMeal(meal.id)}
                          className="p-2 rounded-lg bg-danger-50 text-danger-600 hover:bg-danger-100
                            transition-colors"
                          title="删除收藏"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {savedMeals.length === 0 && (
        <div className="bg-white rounded-2xl p-8 shadow-card text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-neutral-100 flex items-center justify-center">
            <Heart className="w-8 h-8 text-neutral-400" />
          </div>
          <h3 className="font-medium text-neutral-700 mb-1">暂无收藏</h3>
          <p className="text-sm text-neutral-500">
            搭配好食材后，可以点击"保存组合"将其收藏
          </p>
        </div>
      )}

      {showSaveModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-bounce-in">
            <div className="flex items-center justify-between p-4 border-b border-neutral-100">
              <h3 className="font-semibold text-neutral-800 flex items-center gap-2">
                <Heart className="w-5 h-5 text-secondary-500" />
                保存到收藏
              </h3>
              <button
                onClick={() => setShowSaveModal(false)}
                className="p-1.5 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-neutral-500" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  组合名称
                </label>
                <input
                  type="text"
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  placeholder="例如：减脂早餐、健身午餐..."
                  className="w-full px-3 py-2.5 rounded-xl border border-neutral-200
                    focus:outline-none focus:ring-2 focus:ring-primary-500/20
                    focus:border-primary-500 transition-all text-sm"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  备注（可选）
                </label>
                <textarea
                  value={saveNote}
                  onChange={(e) => setSaveNote(e.target.value)}
                  placeholder="添加一些备注信息..."
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-xl border border-neutral-200
                    focus:outline-none focus:ring-2 focus:ring-primary-500/20
                    focus:border-primary-500 transition-all text-sm resize-none"
                />
              </div>

              <div className="p-3 bg-neutral-50 rounded-xl">
                <p className="text-xs font-medium text-neutral-600 mb-2">当前组合包含</p>
                <div className="flex flex-wrap gap-1.5">
                  {currentItems?.map((item, index) => (
                    <span
                      key={index}
                      className="px-2 py-0.5 bg-white rounded-full text-xs text-neutral-600
                        border border-neutral-200"
                    >
                      {item.foodItem.name} ×{item.quantity}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2 p-4 border-t border-neutral-100">
              <button
                onClick={() => setShowSaveModal(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-neutral-600
                  bg-neutral-100 hover:bg-neutral-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={!saveName.trim()}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white
                  bg-gradient-secondary shadow-sm hover:shadow-md transition-all
                  disabled:opacity-50 disabled:cursor-not-allowed"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
