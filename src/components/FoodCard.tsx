import { FoodItem, FoodCategory } from '@/types';
import { Plus, Info } from 'lucide-react';
import { useState } from 'react';

interface FoodCardProps {
  food: FoodItem;
  onAdd: (food: FoodItem) => void;
  isDragging?: boolean;
}

const categoryColors: Record<FoodCategory, { bg: string; text: string; border: string }> = {
  vegetable: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  fruit: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  protein: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  grain: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  dairy: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  nut: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
  seafood: { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200' },
  other: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' },
};

const categoryNames: Record<FoodCategory, string> = {
  vegetable: '蔬菜',
  fruit: '水果',
  protein: '蛋白质',
  grain: '谷物',
  dairy: '乳制品',
  nut: '坚果',
  seafood: '海鲜',
  other: '其他',
};

export const FoodCard: React.FC<FoodCardProps> = ({ food, onAdd, isDragging }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const categoryColor = categoryColors[food.category];

  return (
    <div
      className={`
        relative group bg-white rounded-2xl overflow-hidden
        transition-all duration-300 cursor-grab
        ${isDragging ? 'opacity-50 scale-95' : ''}
        ${isHovered ? 'shadow-card-hover -translate-y-1' : 'shadow-card'}
        border border-neutral-100
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowDetails(false);
      }}
    >
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-neutral-50 to-neutral-100">
        <img
          src={food.image}
          alt={food.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        
        <div className={`
          absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium
          ${categoryColor.bg} ${categoryColor.text} ${categoryColor.border}
          border backdrop-blur-sm
        `}>
          {categoryNames[food.category]}
        </div>

        <button
          onClick={() => setShowDetails(!showDetails)}
          className="absolute top-3 right-3 p-1.5 bg-white/80 backdrop-blur-sm rounded-full
            hover:bg-white transition-colors duration-200"
        >
          <Info className="w-4 h-4 text-neutral-600" />
        </button>

        {isHovered && (
          <button
            onClick={() => onAdd(food)}
            className="absolute bottom-3 right-3 p-2.5 bg-gradient-primary rounded-full
              shadow-lg hover:shadow-xl transition-all duration-200
              hover:scale-110 active:scale-95"
          >
            <Plus className="w-5 h-5 text-white" />
          </button>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-neutral-800 text-base mb-2 truncate">
          {food.name}
        </h3>
        
        <div className="flex items-center justify-between text-sm mb-3">
          <span className="text-neutral-500">
            {food.portion}{food.portionUnit}
          </span>
          <span className="font-semibold text-primary-600">
            {food.calories} kcal
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="text-center p-1.5 bg-red-50 rounded-lg">
            <div className="text-red-600 font-semibold">{food.protein}g</div>
            <div className="text-red-400">蛋白质</div>
          </div>
          <div className="text-center p-1.5 bg-yellow-50 rounded-lg">
            <div className="text-yellow-600 font-semibold">{food.fat}g</div>
            <div className="text-yellow-400">脂肪</div>
          </div>
          <div className="text-center p-1.5 bg-blue-50 rounded-lg">
            <div className="text-blue-600 font-semibold">{food.carbs}g</div>
            <div className="text-blue-400">碳水</div>
          </div>
        </div>

        {food.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {food.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-0.5 bg-neutral-100 text-neutral-500 text-xs rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {showDetails && (
        <div className="absolute inset-0 bg-white/95 backdrop-blur-sm p-4 flex flex-col animate-fade-in">
          <h4 className="font-semibold text-lg mb-3 text-neutral-800">{food.name}</h4>
          
          <div className="space-y-2 text-sm flex-1 overflow-auto">
            <div className="flex justify-between py-1 border-b border-neutral-100">
              <span className="text-neutral-500">膳食纤维</span>
              <span className="font-medium">{food.fiber}g</span>
            </div>
            <div className="flex justify-between py-1 border-b border-neutral-100">
              <span className="text-neutral-500">钠</span>
              <span className="font-medium">{food.sodium}mg</span>
            </div>
          </div>

          <button
            onClick={() => setShowDetails(false)}
            className="mt-3 w-full py-2 text-sm text-neutral-500 hover:text-neutral-700
              transition-colors"
          >
            关闭详情
          </button>
        </div>
      )}
    </div>
  );
};
