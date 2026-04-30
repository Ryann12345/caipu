import { Meal, NutritionStatus, NutritionGoals, DailyRecord } from '@/types';
import { NutritionSummary } from './NutritionProgress';
import { NutritionRadar } from './NutritionRadar';
import { Download, Calendar, Share2, Printer } from 'lucide-react';

interface NutritionReportProps {
  date: string;
  meals: Meal[];
  status: NutritionStatus;
  goals: NutritionGoals;
  dailyRecords?: DailyRecord[];
}

const mealTypeNames: Record<string, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
};

export const NutritionReport: React.FC<NutritionReportProps> = ({
  date,
  meals,
  status,
  goals,
  dailyRecords,
}) => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });
  };

  const getScore = () => {
    let score = 100;
    
    if (status.calories.isOver) score -= 15;
    if (status.calories.isUnder) score -= 5;
    
    if (status.protein.isUnder) score -= 15;
    if (status.protein.isOver) score -= 5;
    
    if (status.fat.isOver) score -= 10;
    if (status.carbs.isOver) score -= 5;
    
    if (status.vegetables.isUnder) score -= 10;
    if (status.sodium.isOver) score -= 10;
    
    return Math.max(score, 0);
  };

  const score = getScore();
  const getGrade = () => {
    if (score >= 90) return { grade: 'A', color: 'text-primary-600', bg: 'bg-primary-100' };
    if (score >= 75) return { grade: 'B', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (score >= 60) return { grade: 'C', color: 'text-warning-600', bg: 'bg-warning-100' };
    return { grade: 'D', color: 'text-danger-600', bg: 'bg-danger-100' };
  };

  const grade = getGrade();

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary-200" />
            <span className="text-primary-100 text-sm">{formatDate(date)}</span>
          </div>
          <div className="flex gap-2">
            <button className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors">
              <Download className="w-4 h-4" />
            </button>
            <button className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors">
              <Share2 className="w-4 h-4" />
            </button>
            <button className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors">
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1">今日营养报告</h2>
            <p className="text-primary-100 text-sm">
              {meals.length} 餐 · {meals.reduce((sum, m) => sum + m.items.length, 0)} 种食材
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className={`w-16 h-16 rounded-full ${grade.bg} flex items-center justify-center`}>
                <span className={`text-3xl font-bold ${grade.color}`}>{grade.grade}</span>
              </div>
              <p className="text-xs text-primary-100 mt-1">综合评级</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold">{score}</div>
              <p className="text-xs text-primary-100">健康评分</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h3 className="text-base font-semibold text-neutral-800 mb-4">营养摄入详情</h3>
          <NutritionSummary
            calories={status.calories.current}
            protein={status.protein.current}
            fat={status.fat.current}
            carbs={status.carbs.current}
            fiber={status.fiber.current}
            sodium={status.sodium.current}
            targetCalories={goals.calories}
            targetProtein={goals.protein}
            targetFat={goals.fat}
            targetCarbs={goals.carbs}
            targetFiber={goals.fiber}
            targetSodium={goals.sodium}
            showWarnings={false}
          />
        </div>

        <NutritionRadar status={status} title="营养均衡度雷达图" />
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-card">
        <h3 className="text-base font-semibold text-neutral-800 mb-4">各餐详情</h3>
        
        <div className="space-y-4">
          {['breakfast', 'lunch', 'dinner'].map((mealType) => {
            const meal = meals.find(m => m.type === mealType);
            const items = meal?.items || [];
            
            const mealCalories = items.reduce((sum, item) => sum + item.foodItem.calories * item.quantity, 0);
            const mealProtein = items.reduce((sum, item) => sum + item.foodItem.protein * item.quantity, 0);
            const mealFat = items.reduce((sum, item) => sum + item.foodItem.fat * item.quantity, 0);
            const mealCarbs = items.reduce((sum, item) => sum + item.foodItem.carbs * item.quantity, 0);

            return (
              <div key={mealType} className={`
                p-4 rounded-xl border
                ${items.length > 0 ? 'bg-neutral-50 border-neutral-200' : 'bg-neutral-50/50 border-neutral-100'}
              `}>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-neutral-800">
                    {mealTypeNames[mealType]}
                  </h4>
                  {items.length > 0 ? (
                    <div className="flex items-center gap-3 text-xs text-neutral-500">
                      <span className="font-medium text-orange-600">{Math.round(mealCalories)} kcal</span>
                      <span>蛋白 {mealProtein.toFixed(1)}g</span>
                      <span>脂肪 {mealFat.toFixed(1)}g</span>
                      <span>碳水 {mealCarbs.toFixed(1)}g</span>
                    </div>
                  ) : (
                    <span className="text-sm text-neutral-400">未添加食材</span>
                  )}
                </div>

                {items.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2 p-2 bg-white rounded-lg border border-neutral-100"
                      >
                        <img
                          src={item.foodItem.image}
                          alt={item.foodItem.name}
                          className="w-8 h-8 rounded-lg object-cover"
                          loading="lazy"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-neutral-700 truncate">
                            {item.foodItem.name}
                          </p>
                          <p className="text-xs text-neutral-400">
                            ×{item.quantity} · {Math.round(item.foodItem.calories * item.quantity)} kcal
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-gradient-to-br from-primary-50 to-green-50 rounded-2xl p-5 border border-primary-200">
        <h3 className="text-base font-semibold text-primary-800 mb-3">💡 营养师建议</h3>
        
        <div className="space-y-2 text-sm text-primary-700">
          {score >= 90 && (
            <p>🎉 太棒了！您今天的饮食搭配非常健康。继续保持这样的良好习惯，均衡的营养摄入是健康生活的基础。</p>
          )}
          
          {status.vegetables.isUnder && (
            <p>🥬 建议增加蔬菜摄入。蔬菜富含膳食纤维、维生素和矿物质，建议每餐至少吃一份蔬菜。</p>
          )}
          
          {status.protein.isUnder && (
            <p>🥩 蛋白质摄入偏低。建议增加鸡蛋、瘦肉、鱼类或豆制品的摄入，蛋白质有助于肌肉修复和维持饱腹感。</p>
          )}
          
          {status.calories.isOver && (
            <p>⚖️ 热量摄入超标。建议适当减少主食或高脂食材的摄入，或增加运动量来消耗多余的热量。</p>
          )}
          
          {status.fat.isOver && (
            <p>🥑 脂肪摄入偏高。建议选择更健康的脂肪来源，如坚果、橄榄油，减少油炸食品和肥肉的摄入。</p>
          )}
          
          {status.sodium.isOver && (
            <p>🧂 钠摄入超标。建议减少盐的使用，避免加工食品和腌制食品，过多的钠会增加高血压风险。</p>
          )}
          
          {score >= 60 && score < 90 && (
            <p>💪 总体来说还不错！只要在上述方面稍作调整，您的饮食会更加健康均衡。</p>
          )}
        </div>
      </div>
    </div>
  );
};
