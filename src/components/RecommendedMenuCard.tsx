import { RecommendedMenu, MealType, PlateItem } from '@/types';
import { Clock, Flame, ChevronRight, Check } from 'lucide-react';
import { useState } from 'react';

interface RecommendedMenuCardProps {
  menu: RecommendedMenu;
  onSelect: (menu: RecommendedMenu) => void;
  isSelected?: boolean;
}

const mealTypeNames: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
};

export const RecommendedMenuCard: React.FC<RecommendedMenuCardProps> = ({
  menu,
  onSelect,
  isSelected = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={`
      bg-white rounded-2xl overflow-hidden shadow-card transition-all duration-300
      hover:shadow-card-hover border border-neutral-100
      ${isSelected ? 'ring-2 ring-primary-500' : ''}
    `}>
      <div className="relative h-40 overflow-hidden">
        <img
          src={menu.image}
          alt={menu.name}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center justify-between">
            <h3 className="text-white font-semibold text-lg">{menu.name}</h3>
            {isSelected && (
              <div className="p-1.5 bg-primary-500 rounded-full">
                <Check className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        </div>

        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-primary-700">
            {menu.category}
          </span>
        </div>
      </div>

      <div className="p-4">
        <p className="text-sm text-neutral-600 mb-3 line-clamp-2">
          {menu.description}
        </p>

        <div className="flex items-center gap-4 mb-3 text-xs">
          <div className="flex items-center gap-1.5 text-orange-600">
            <Flame className="w-4 h-4" />
            <span className="font-medium">{menu.totalNutrition.calories} kcal</span>
          </div>
          <div className="flex items-center gap-1 text-neutral-500">
            <Clock className="w-4 h-4" />
            <span>一日三餐</span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-3">
          <div className="text-center p-2 bg-red-50 rounded-lg">
            <div className="text-red-600 font-semibold text-sm">{menu.totalNutrition.protein}g</div>
            <div className="text-red-400 text-xs">蛋白</div>
          </div>
          <div className="text-center p-2 bg-yellow-50 rounded-lg">
            <div className="text-yellow-600 font-semibold text-sm">{menu.totalNutrition.fat}g</div>
            <div className="text-yellow-400 text-xs">脂肪</div>
          </div>
          <div className="text-center p-2 bg-blue-50 rounded-lg">
            <div className="text-blue-600 font-semibold text-sm">{menu.totalNutrition.carbs}g</div>
            <div className="text-blue-400 text-xs">碳水</div>
          </div>
          <div className="text-center p-2 bg-green-50 rounded-lg">
            <div className="text-green-600 font-semibold text-sm">
              {Math.round((menu.totalNutrition.protein * 4 + menu.totalNutrition.fat * 9 + menu.totalNutrition.carbs * 4) / 100)}%
            </div>
            <div className="text-green-400 text-xs">均衡度</div>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700
            transition-colors mb-3"
        >
          <span>{isExpanded ? '收起详情' : '查看餐单详情'}</span>
          <ChevronRight className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} />
        </button>

        {isExpanded && (
          <div className="space-y-2 mb-3 animate-fade-in">
            {menu.meals.map((meal, index) => (
              <div key={index} className="p-2.5 bg-neutral-50 rounded-lg">
                <p className="font-medium text-sm text-neutral-700 mb-1.5">
                  {mealTypeNames[meal.type]}
                </p>
                <div className="flex flex-wrap gap-1">
                  {meal.items.map((item, itemIndex) => (
                    <span
                      key={itemIndex}
                      className="px-2 py-0.5 bg-white rounded-full text-xs text-neutral-600
                        border border-neutral-200"
                    >
                      {item.foodItem.name} ×{item.quantity}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 mb-4">
          {menu.tags.map((tag, index) => (
            <span
              key={index}
              className="px-2 py-0.5 bg-neutral-100 text-neutral-500 text-xs rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>

        <button
          onClick={() => onSelect(menu)}
          className={`
            w-full py-2.5 rounded-xl font-medium text-sm transition-all duration-200
            ${isSelected
              ? 'bg-primary-50 text-primary-700 border border-primary-200'
              : 'bg-gradient-primary text-white shadow-sm hover:shadow-md active:scale-98'
            }
          `}
        >
          {isSelected ? '✓ 已选用此菜单' : '选用此菜单'}
        </button>
      </div>
    </div>
  );
};
