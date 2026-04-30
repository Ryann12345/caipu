import { CheckCircle, AlertTriangle, XCircle, Carrot, Leaf, Apple } from 'lucide-react';
import { NutritionStatus, PlateItem } from '@/types';

interface StatusIndicatorProps {
  status: NutritionStatus;
  plateItems: PlateItem[];
}

const getVegetableCount = (items: PlateItem[]): number => {
  return items
    .filter(item => item.foodItem.category === 'vegetable')
    .reduce((sum, item) => sum + item.quantity, 0);
};

const getProteinCount = (items: PlateItem[]): number => {
  return items
    .filter(item => ['protein', 'seafood', 'dairy'].includes(item.foodItem.category))
    .reduce((sum, item) => sum + item.quantity, 0);
};

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, plateItems }) => {
  const vegetableCount = getVegetableCount(plateItems);
  const proteinCount = getProteinCount(plateItems);

  const issues = [];
  
  if (status.calories.isOver) {
    issues.push({
      type: 'danger' as const,
      message: '热量超标',
      detail: `当前 ${Math.round(status.calories.current)} kcal，目标 ${status.calories.target} kcal`,
      icon: XCircle,
    });
  }
  
  if (status.protein.isUnder) {
    issues.push({
      type: 'warning' as const,
      message: '蛋白质摄入不足',
      detail: `当前 ${status.protein.current.toFixed(1)}g，建议增加肉类、蛋类或豆制品，蛋白质含量 ${proteinCount.toFixed(1)} 份`,
      icon: AlertTriangle,
    });
  }
  
  if (status.vegetables.isUnder) {
    issues.push({
      type: 'warning' as const,
      message: '蔬菜摄入不足',
      detail: `当前蔬菜 ${vegetableCount.toFixed(1)} 份，建议至少 ${status.vegetables.target} 份`,
      icon: Carrot,
    });
  }
  
  if (status.fat.isOver) {
    issues.push({
      type: 'warning' as const,
      message: '脂肪摄入偏高',
      detail: `当前 ${status.fat.current.toFixed(1)}g，建议减少高脂食材`,
      icon: AlertTriangle,
    });
  }
  
  if (status.sodium.isOver) {
    issues.push({
      type: 'warning' as const,
      message: '钠摄入超标',
      detail: `当前 ${Math.round(status.sodium.current)}mg，注意控制盐和加工食品`,
      icon: AlertTriangle,
    });
  }

  const isHealthy = issues.length === 0;
  const hasDanger = issues.some(issue => issue.type === 'danger');

  return (
    <div className="space-y-3">
      <div className={`
        flex items-center gap-3 p-4 rounded-xl
        ${isHealthy 
          ? 'bg-gradient-to-r from-primary-50 to-green-50 border border-primary-200' 
          : hasDanger 
            ? 'bg-gradient-to-r from-danger-50 to-red-50 border border-danger-200'
            : 'bg-gradient-to-r from-warning-50 to-amber-50 border border-warning-200'
        }
      `}>
        <div className={`
          p-2 rounded-full
          ${isHealthy ? 'bg-primary-100' : hasDanger ? 'bg-danger-100' : 'bg-warning-100'}
        `}>
          {isHealthy ? (
            <CheckCircle className="w-6 h-6 text-primary-600" />
          ) : hasDanger ? (
            <XCircle className="w-6 h-6 text-danger-600" />
          ) : (
            <AlertTriangle className="w-6 h-6 text-warning-600" />
          )}
        </div>
        
        <div>
          <h4 className={`font-semibold text-base ${isHealthy ? 'text-primary-700' : hasDanger ? 'text-danger-700' : 'text-warning-700'}`}>
            {isHealthy 
              ? '✨ 营养搭配良好' 
              : hasDanger 
                ? '⚠️ 需要注意饮食'
                : '💡 有改善空间'
            }
          </h4>
          <p className="text-sm text-neutral-600 mt-0.5">
            {isHealthy 
              ? '继续保持均衡的饮食习惯！'
              : `发现 ${issues.length} 个需要关注的问题`
            }
          </p>
        </div>
      </div>

      {issues.length > 0 && (
        <div className="space-y-2">
          {issues.map((issue, index) => {
            const IconComponent = issue.icon;
            const isDanger = issue.type === 'danger';
            
            return (
              <div
                key={index}
                className={`
                  flex items-start gap-2.5 p-3 rounded-xl
                  ${isDanger ? 'bg-danger-50 border border-danger-100' : 'bg-warning-50 border border-warning-100'}
                `}
              >
                <div className={`
                  p-1 rounded-full mt-0.5 flex-shrink-0
                  ${isDanger ? 'bg-danger-100' : 'bg-warning-100'}
                `}>
                  <IconComponent className={`w-4 h-4 ${isDanger ? 'text-danger-600' : 'text-warning-600'}`} />
                </div>
                
                <div>
                  <p className={`font-medium text-sm ${isDanger ? 'text-danger-700' : 'text-warning-700'}`}>
                    {issue.message}
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {issue.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 pt-2">
        <div className="flex flex-col items-center p-3 bg-green-50 rounded-xl">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mb-2">
            <Leaf className="w-5 h-5 text-green-600" />
          </div>
          <span className="text-lg font-bold text-green-700">{vegetableCount.toFixed(1)}</span>
          <span className="text-xs text-green-600">蔬菜份数</span>
          <span className="text-xs text-neutral-400 mt-0.5">目标 {status.vegetables.target} 份</span>
        </div>

        <div className="flex flex-col items-center p-3 bg-red-50 rounded-xl">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center mb-2">
            <span className="text-lg">🥩</span>
          </div>
          <span className="text-lg font-bold text-red-700">{proteinCount.toFixed(1)}</span>
          <span className="text-xs text-red-600">蛋白份数</span>
          <span className="text-xs text-neutral-400 mt-0.5">{status.protein.current.toFixed(1)}g</span>
        </div>

        <div className="flex flex-col items-center p-3 bg-orange-50 rounded-xl">
          <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center mb-2">
            <Apple className="w-5 h-5 text-orange-600" />
          </div>
          <span className="text-lg font-bold text-orange-700">{Math.round(status.calories.current)}</span>
          <span className="text-xs text-orange-600">总热量</span>
          <span className="text-xs text-neutral-400 mt-0.5">{status.calories.percentage.toFixed(0)}%</span>
        </div>
      </div>
    </div>
  );
};
