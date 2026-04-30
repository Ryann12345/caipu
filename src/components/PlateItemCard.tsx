import { PlateItem } from '@/types';
import { X, Minus, Plus, GripVertical } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface PlateItemCardProps {
  item: PlateItem;
  onRemove: (id: string) => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
}

export const PlateItemCard: React.FC<PlateItemCardProps> = ({
  item,
  onRemove,
  onUpdateQuantity,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 1,
  };

  const totalCalories = item.foodItem.calories * item.quantity;
  const totalProtein = item.foodItem.protein * item.quantity;
  const totalFat = item.foodItem.fat * item.quantity;
  const totalCarbs = item.foodItem.carbs * item.quantity;

  const handleDecrease = () => {
    if (item.quantity > 0.5) {
      onUpdateQuantity(item.id, item.quantity - 0.5);
    } else {
      onRemove(item.id);
    }
  };

  const handleIncrease = () => {
    onUpdateQuantity(item.id, item.quantity + 0.5);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        flex items-center gap-3 p-3 bg-white rounded-xl
        border border-neutral-100 shadow-sm
        transition-all duration-200
        ${isDragging ? 'ring-2 ring-primary-500/50 shadow-lg' : ''}
        hover:shadow-md
      `}
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-1 text-neutral-300 hover:text-neutral-500
          transition-colors"
      >
        <GripVertical className="w-5 h-5" />
      </div>

      <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-neutral-100 flex-shrink-0">
        <img
          src={item.foodItem.image}
          alt={item.foodItem.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        
        <div className="absolute bottom-0 left-0 right-0 bg-black/50 backdrop-blur-sm
          text-white text-xs font-medium text-center py-0.5">
          {item.foodItem.portion}{item.foodItem.portionUnit}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-neutral-800 text-sm truncate">
          {item.foodItem.name}
        </h4>
        
        <div className="flex items-center gap-3 text-xs text-neutral-500 mt-0.5">
          <span className="font-medium text-primary-600">
            {Math.round(totalCalories)} kcal
          </span>
          <span>× {item.quantity}份</span>
        </div>

        <div className="flex gap-2 mt-1 text-xs">
          <span className="text-red-500">蛋白 {totalProtein.toFixed(1)}g</span>
          <span className="text-yellow-600">脂肪 {totalFat.toFixed(1)}g</span>
          <span className="text-blue-500">碳水 {totalCarbs.toFixed(1)}g</span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={handleDecrease}
          className="p-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200
            transition-colors duration-200"
        >
          <Minus className="w-4 h-4 text-neutral-600" />
        </button>

        <span className="w-10 text-center font-semibold text-neutral-800 text-sm">
          {item.quantity}
        </span>

        <button
          onClick={handleIncrease}
          className="p-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200
            transition-colors duration-200"
        >
          <Plus className="w-4 h-4 text-neutral-600" />
        </button>
      </div>

      <button
        onClick={() => onRemove(item.id)}
        className="p-1.5 rounded-lg hover:bg-danger-50 transition-colors duration-200
          text-neutral-400 hover:text-danger-500"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
