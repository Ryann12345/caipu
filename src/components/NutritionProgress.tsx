import { Flame, Beef, Droplet, Wheat, Leaf, AlertTriangle } from 'lucide-react';
import { ReactNode } from 'react';

interface NutritionProgressProps {
  label: string;
  current: number;
  target: number;
  unit: string;
  icon: ReactNode;
  color: 'primary' | 'warning' | 'danger' | 'blue' | 'purple';
  showWarning?: boolean;
  warningMessage?: string;
}

const colorStyles: Record<string, {
  bg: string;
  fill: string;
  text: string;
  light: string;
}> = {
  primary: {
    bg: 'bg-primary-100',
    fill: 'bg-gradient-primary',
    text: 'text-primary-600',
    light: 'bg-primary-50',
  },
  warning: {
    bg: 'bg-warning-100',
    fill: 'bg-gradient-warning',
    text: 'text-warning-600',
    light: 'bg-warning-50',
  },
  danger: {
    bg: 'bg-danger-100',
    fill: 'bg-gradient-secondary',
    text: 'text-danger-600',
    light: 'bg-danger-50',
  },
  blue: {
    bg: 'bg-blue-100',
    fill: 'bg-gradient-to-r from-blue-500 to-blue-600',
    text: 'text-blue-600',
    light: 'bg-blue-50',
  },
  purple: {
    bg: 'bg-purple-100',
    fill: 'bg-gradient-to-r from-purple-500 to-purple-600',
    text: 'text-purple-600',
    light: 'bg-purple-50',
  },
};

export const NutritionProgress: React.FC<NutritionProgressProps> = ({
  label,
  current,
  target,
  unit,
  icon,
  color,
  showWarning = false,
  warningMessage,
}) => {
  const percentage = Math.min((current / target) * 100, 100);
  const isOver = current > target;
  const isUnder = current < target * 0.5;
  const styles = colorStyles[color];

  let statusColor = styles.text;
  let statusIcon = icon;

  if (isOver) {
    statusColor = 'text-danger-500';
  } else if (isUnder) {
    statusColor = 'text-warning-500';
  }

  return (
    <div className={`
      p-3 rounded-xl transition-all duration-200
      ${showWarning ? (isOver || isUnder ? styles.light + ' ring-1 ring-current' : '') : ''}
    `}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${styles.light}`}>
            <div className={styles.text}>
              {statusIcon}
            </div>
          </div>
          <span className="font-medium text-neutral-700 text-sm">{label}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className={`font-semibold text-sm ${statusColor}`}>
            {current.toFixed(1)}
          </span>
          <span className="text-neutral-400 text-xs">/ {target}{unit}</span>
        </div>
      </div>

      <div className="relative h-2.5 bg-neutral-100 rounded-full overflow-hidden">
        <div
          className={`
            absolute inset-y-0 left-0 rounded-full
            ${isOver ? 'bg-gradient-secondary' : styles.fill}
            transition-all duration-500 ease-out
          `}
          style={{ width: `${percentage}%` }}
        />
        
        <div
          className="absolute inset-y-0 w-0.5 bg-neutral-300"
          style={{ left: '50%' }}
        />
        <div
          className="absolute inset-y-0 w-0.5 bg-neutral-300"
          style={{ left: '100%' }}
        />
      </div>

      <div className="flex justify-between mt-1 text-xs text-neutral-400">
        <span>0</span>
        <span>50%</span>
        <span>100%</span>
      </div>

      {showWarning && (isOver || isUnder) && (
        <div className={`
          mt-2 p-2 rounded-lg text-xs flex items-start gap-1.5
          ${isOver ? 'bg-danger-50 text-danger-600' : 'bg-warning-50 text-warning-600'}
        `}>
          {warningMessage || (
            isOver 
              ? '⚠️ 摄入量已超标，建议减少或替换食材'
              : '⚠️ 摄入量偏低，建议增加相关食材'
          )}
        </div>
      )}
    </div>
  );
};

export const NutritionSummary: React.FC<{
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  sodium: number;
  targetCalories: number;
  targetProtein: number;
  targetFat: number;
  targetCarbs: number;
  targetFiber: number;
  targetSodium: number;
  showWarnings?: boolean;
}> = ({
  calories,
  protein,
  fat,
  carbs,
  fiber,
  sodium,
  targetCalories,
  targetProtein,
  targetFat,
  targetCarbs,
  targetFiber,
  targetSodium,
  showWarnings = true,
}) => {
  return (
    <div className="space-y-3">
      <NutritionProgress
        label="热量"
        current={calories}
        target={targetCalories}
        unit="kcal"
        icon={<Flame className="w-4 h-4" />}
        color="primary"
        showWarning={showWarnings}
        warningMessage={calories > targetCalories 
          ? '⚠️ 热量超标，注意控制总能量摄入'
          : '⚠️ 热量偏低，建议增加营养丰富的食材'
        }
      />
      
      <div className="grid grid-cols-2 gap-3">
        <NutritionProgress
          label="蛋白质"
          current={protein}
          target={targetProtein}
          unit="g"
          icon={<Beef className="w-4 h-4" />}
          color="danger"
          showWarning={showWarnings}
          warningMessage={protein < targetProtein * 0.5 
            ? '⚠️ 蛋白质摄入不足，建议增加肉类、蛋类或豆制品'
            : undefined
          }
        />
        
        <NutritionProgress
          label="脂肪"
          current={fat}
          target={targetFat}
          unit="g"
          icon={<Droplet className="w-4 h-4" />}
          color="warning"
          showWarning={showWarnings}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <NutritionProgress
          label="碳水化合物"
          current={carbs}
          target={targetCarbs}
          unit="g"
          icon={<Wheat className="w-4 h-4" />}
          color="blue"
          showWarning={showWarnings}
        />
        
        <NutritionProgress
          label="膳食纤维"
          current={fiber}
          target={targetFiber}
          unit="g"
          icon={<Leaf className="w-4 h-4" />}
          color="purple"
          showWarning={showWarnings}
          warningMessage={fiber < targetFiber * 0.5 
            ? '⚠️ 膳食纤维不足，建议增加蔬菜和全谷物'
            : undefined
          }
        />
      </div>

      <NutritionProgress
        label="钠"
        current={sodium}
        target={targetSodium}
        unit="mg"
        icon={<AlertTriangle className="w-4 h-4" />}
        color="warning"
        showWarning={showWarnings}
        warningMessage={sodium > targetSodium 
          ? '⚠️ 钠摄入超标，注意控制盐和加工食品'
          : undefined
        }
      />
    </div>
  );
};
