import { PlateItem, MealType } from '@/types';
import { PlateItemCard } from './PlateItemCard';
import { DndContext, DragOverlay, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragStartEvent, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useState } from 'react';
import { Plus, Utensils } from 'lucide-react';

interface PlateProps {
  type: MealType;
  items: PlateItem[];
  onRemoveItem: (id: string) => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onReorderItems: (items: PlateItem[]) => void;
  onAddFood?: () => void;
}

const mealTypeNames: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
};

const mealTypeIcons: Record<MealType, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
};

const mealTypeColors: Record<MealType, { bg: string; border: string; text: string }> = {
  breakfast: { 
    bg: 'from-orange-50 to-amber-50', 
    border: 'border-orange-200',
    text: 'text-orange-600'
  },
  lunch: { 
    bg: 'from-green-50 to-emerald-50', 
    border: 'border-green-200',
    text: 'text-green-600'
  },
  dinner: { 
    bg: 'from-indigo-50 to-blue-50', 
    border: 'border-indigo-200',
    text: 'text-indigo-600'
  },
};

export const Plate: React.FC<PlateProps> = ({
  type,
  items,
  onRemoveItem,
  onUpdateQuantity,
  onReorderItems,
  onAddFood,
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex(item => item.id === active.id);
      const newIndex = items.findIndex(item => item.id === over.id);
      
      if (oldIndex !== -1 && newIndex !== -1) {
        onReorderItems(arrayMove(items, oldIndex, newIndex));
      }
    }
  };

  const activeItem = activeId ? items.find(item => item.id === activeId) : null;

  const totalCalories = items.reduce((sum, item) => sum + item.foodItem.calories * item.quantity, 0);
  const totalProtein = items.reduce((sum, item) => sum + item.foodItem.protein * item.quantity, 0);
  const totalFat = items.reduce((sum, item) => sum + item.foodItem.fat * item.quantity, 0);
  const totalCarbs = items.reduce((sum, item) => sum + item.foodItem.carbs * item.quantity, 0);

  const colors = mealTypeColors[type];

  return (
    <div className={`
      rounded-2xl overflow-hidden border ${colors.border}
      bg-gradient-to-br ${colors.bg}
      shadow-sm
    `}>
      <div className="flex items-center justify-between p-4 border-b border-white/50">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{mealTypeIcons[type]}</span>
          <div>
            <h3 className={`font-semibold text-lg ${colors.text}`}>
              {mealTypeNames[type]}
            </h3>
            {items.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-neutral-500 mt-0.5">
                <span>{Math.round(totalCalories)} kcal</span>
                <span className="text-neutral-300">|</span>
                <span>蛋白 {totalProtein.toFixed(1)}g</span>
                <span className="text-neutral-300">|</span>
                <span>脂肪 {totalFat.toFixed(1)}g</span>
                <span className="text-neutral-300">|</span>
                <span>碳水 {totalCarbs.toFixed(1)}g</span>
              </div>
            )}
          </div>
        </div>
        
        {onAddFood && (
          <button
            onClick={onAddFood}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 rounded-full
              text-sm font-medium transition-all duration-200
              ${colors.text} bg-white/80 hover:bg-white
              border border-white/50 hover:border-white
            `}
          >
            <Plus className="w-4 h-4" />
            <span>添加食材</span>
          </button>
        )}
      </div>

      <div className="p-4">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-neutral-400">
            <div className="w-20 h-20 rounded-full bg-white/50 flex items-center justify-center mb-4">
              <Utensils className="w-10 h-10 text-neutral-300" />
            </div>
            <p className="text-sm font-medium">暂无食材</p>
            <p className="text-xs mt-1">从右侧食材库拖拽或点击添加</p>
            {onAddFood && (
              <button
                onClick={onAddFood}
                className={`
                  mt-4 flex items-center gap-1.5 px-4 py-2 rounded-full
                  text-sm font-medium transition-all duration-200
                  ${colors.text} bg-white hover:shadow-md
                `}
              >
                <Plus className="w-4 h-4" />
                <span>浏览食材库</span>
              </button>
            )}
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={items.map(item => item.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {items.map((item) => (
                  <PlateItemCard
                    key={item.id}
                    item={item}
                    onRemove={onRemoveItem}
                    onUpdateQuantity={onUpdateQuantity}
                  />
                ))}
              </div>
            </SortableContext>

            <DragOverlay>
              {activeItem ? (
                <div className="opacity-90 scale-105">
                  <PlateItemCard
                    item={activeItem}
                    onRemove={() => {}}
                    onUpdateQuantity={() => {}}
                  />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        )}
      </div>
    </div>
  );
};
