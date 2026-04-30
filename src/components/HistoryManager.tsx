import { DailyRecord, MealType } from '@/types';
import { History, TrendingUp, TrendingDown, Minus, ChevronRight, Calendar } from 'lucide-react';
import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface HistoryManagerProps {
  records: DailyRecord[];
  onSelectRecord?: (record: DailyRecord) => void;
}

const mealTypeNames: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
};

export const HistoryManager: React.FC<HistoryManagerProps> = ({
  records,
  onSelectRecord,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month'>('week');

  const sortedRecords = [...records].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const recentRecords = selectedPeriod === 'week' 
    ? sortedRecords.slice(0, 7) 
    : sortedRecords.slice(0, 30);

  const getTrendData = () => {
    return recentRecords
      .slice()
      .reverse()
      .map((record, index) => ({
        day: selectedPeriod === 'week' 
          ? `第${index + 1}天`
          : `${new Date(record.date).getMonth() + 1}/${new Date(record.date).getDate()}`,
        热量: Math.round(record.totalNutrition.calories),
        蛋白质: Math.round(record.totalNutrition.protein),
        日期: record.date,
      }));
  };

  const getAverageStats = () => {
    if (recentRecords.length === 0) return null;
    
    const avgCalories = recentRecords.reduce((sum, r) => sum + r.totalNutrition.calories, 0) / recentRecords.length;
    const avgProtein = recentRecords.reduce((sum, r) => sum + r.totalNutrition.protein, 0) / recentRecords.length;
    const avgFat = recentRecords.reduce((sum, r) => sum + r.totalNutrition.fat, 0) / recentRecords.length;
    const avgCarbs = recentRecords.reduce((sum, r) => sum + r.totalNutrition.carbs, 0) / recentRecords.length;
    
    const goodDays = recentRecords.filter(r => 
      !r.status.calories.isOver && 
      !r.status.protein.isUnder &&
      !r.status.vegetables.isUnder
    ).length;

    return {
      avgCalories: Math.round(avgCalories),
      avgProtein: Math.round(avgProtein * 10) / 10,
      avgFat: Math.round(avgFat * 10) / 10,
      avgCarbs: Math.round(avgCarbs * 10) / 10,
      goodDays,
      totalDays: recentRecords.length,
      goodPercentage: Math.round((goodDays / recentRecords.length) * 100),
    };
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) return '今天';
    if (date.toDateString() === yesterday.toDateString()) return '昨天';
    
    return date.toLocaleDateString('zh-CN', { 
      month: 'short', 
      day: 'numeric',
      weekday: 'short'
    });
  };

  const getDayTrend = (record: DailyRecord) => {
    const index = sortedRecords.findIndex(r => r.date === record.date);
    if (index >= sortedRecords.length - 1) return 'neutral';
    
    const nextRecord = sortedRecords[index + 1];
    const diff = record.totalNutrition.calories - nextRecord.totalNutrition.calories;
    
    if (Math.abs(diff) < 50) return 'neutral';
    return diff > 0 ? 'up' : 'down';
  };

  const stats = getAverageStats();
  const trendData = getTrendData();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-neutral-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary-500" />
            营养趋势
          </h3>
          <div className="flex gap-1 bg-neutral-100 p-1 rounded-lg">
            <button
              onClick={() => setSelectedPeriod('week')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all
                ${selectedPeriod === 'week'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
                }
              `}
            >
              近7天
            </button>
            <button
              onClick={() => setSelectedPeriod('month')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all
                ${selectedPeriod === 'month'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
                }
              `}
            >
              近30天
            </button>
          </div>
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <div className="p-3 bg-orange-50 rounded-xl text-center">
              <p className="text-2xl font-bold text-orange-600">{stats.avgCalories}</p>
              <p className="text-xs text-orange-500">平均热量 (kcal)</p>
            </div>
            <div className="p-3 bg-red-50 rounded-xl text-center">
              <p className="text-2xl font-bold text-red-600">{stats.avgProtein}g</p>
              <p className="text-xs text-red-500">平均蛋白质</p>
            </div>
            <div className="p-3 bg-primary-50 rounded-xl text-center">
              <p className="text-2xl font-bold text-primary-600">{stats.goodDays}</p>
              <p className="text-xs text-primary-500">良好天数</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.goodPercentage}%</p>
              <p className="text-xs text-blue-500">达标率</p>
            </div>
          </div>
        )}

        {trendData.length > 0 && (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis 
                  dataKey="day" 
                  tick={{ fill: '#71717a', fontSize: 12 }} 
                  axisLine={{ stroke: '#e4e4e7' }}
                />
                <YAxis 
                  tick={{ fill: '#71717a', fontSize: 12 }} 
                  axisLine={{ stroke: '#e4e4e7' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e4e4e7',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="热量"
                  stroke="#22c55e"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorCalories)"
                />
                <Line
                  type="monotone"
                  dataKey="蛋白质"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-card">
        <h3 className="font-semibold text-neutral-800 mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-primary-500" />
          历史记录
        </h3>

        {sortedRecords.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-neutral-100 flex items-center justify-center">
              <Calendar className="w-8 h-8 text-neutral-400" />
            </div>
            <p className="font-medium text-neutral-600 mb-1">暂无历史记录</p>
            <p className="text-sm text-neutral-400">
              完成一天的饮食规划后保存，即可在这里查看历史记录
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {sortedRecords.slice(0, 14).map((record) => {
              const trend = getDayTrend(record);
              const isGoodDay = !record.status.calories.isOver && 
                !record.status.protein.isUnder &&
                !record.status.vegetables.isUnder;

              return (
                <div
                  key={record.date}
                  onClick={() => onSelectRecord?.(record)}
                  className={`
                    flex items-center justify-between p-3 rounded-xl
                    transition-all duration-200 cursor-pointer
                    ${isGoodDay ? 'bg-primary-50 hover:bg-primary-100' : 'bg-neutral-50 hover:bg-neutral-100'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div className={`
                      w-10 h-10 rounded-full flex items-center justify-center
                      ${isGoodDay ? 'bg-primary-200' : 'bg-neutral-200'}
                    `}>
                      <span className="text-sm font-semibold">
                        {new Date(record.date).getDate()}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-neutral-800 text-sm">
                          {formatDate(record.date)}
                        </p>
                        {isGoodDay && (
                          <span className="px-1.5 py-0.5 bg-primary-500 text-white text-xs rounded-full">
                            良好
                          </span>
                        )}
                        {trend !== 'neutral' && (
                          <span className={`flex items-center gap-0.5 text-xs
                            ${trend === 'up' ? 'text-danger-500' : 'text-primary-500'}
                          `}>
                            {trend === 'up' ? (
                              <TrendingUp className="w-3 h-3" />
                            ) : (
                              <TrendingDown className="w-3 h-3" />
                            )}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-neutral-500 mt-0.5">
                        <span>{record.meals.length} 餐</span>
                        <span className="text-neutral-300">|</span>
                        <span className="text-orange-600">
                          {Math.round(record.totalNutrition.calories)} kcal
                        </span>
                        <span className="text-neutral-300">|</span>
                        <span>蛋白 {record.totalNutrition.protein.toFixed(1)}g</span>
                      </div>
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-neutral-300" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
