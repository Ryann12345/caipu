import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import { NutritionStatus } from '@/types';

interface NutritionRadarProps {
  status: NutritionStatus;
  title?: string;
}

export const NutritionRadar: React.FC<NutritionRadarProps> = ({ status, title = '营养均衡度' }) => {
  const data = [
    {
      subject: '热量',
      A: Math.min(status.calories.percentage, 120),
      fullMark: 100,
    },
    {
      subject: '蛋白质',
      A: Math.min(status.protein.percentage, 120),
      fullMark: 100,
    },
    {
      subject: '脂肪',
      A: Math.min(status.fat.percentage, 120),
      fullMark: 100,
    },
    {
      subject: '碳水',
      A: Math.min(status.carbs.percentage, 120),
      fullMark: 100,
    },
    {
      subject: '纤维',
      A: Math.min(status.fiber.percentage, 120),
      fullMark: 100,
    },
    {
      subject: '蔬菜',
      A: Math.min(status.vegetables.percentage, 120),
      fullMark: 100,
    },
  ];

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: { subject: string; A: number } }> }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-neutral-100">
          <p className="font-medium text-neutral-800">{data.subject}</p>
          <p className="text-sm">
            <span className={data.A > 100 ? 'text-danger-500' : data.A < 50 ? 'text-warning-500' : 'text-primary-500'}>
              {data.A.toFixed(1)}%
            </span>
            <span className="text-neutral-400 text-xs ml-1">
              {data.A > 100 ? ' (超标)' : data.A < 50 ? ' (偏低)' : ' (正常)'}
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-card">
      <h3 className="text-base font-semibold text-neutral-800 mb-5">{title}</h3>
      
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} cx="50%" cy="48%" outerRadius="78%">
            <PolarGrid 
              stroke="#e4e4e7" 
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            <PolarAngleAxis 
              dataKey="subject" 
              tick={{ 
                fill: '#3f3f46', 
                fontSize: 14,
                fontWeight: 600
              }}
            />
            <PolarRadiusAxis 
              angle={30} 
              domain={[0, 120]} 
              tick={{ fill: '#71717a', fontSize: 11 }}
              tickCount={4}
              axisLine={false}
            />
            <Radar
              name="营养摄入"
              dataKey="A"
              stroke="#22c55e"
              fill="#22c55e"
              fillOpacity={0.25}
              strokeWidth={3}
            />
            <Tooltip content={<CustomTooltip />} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-4 h-4 rounded-full bg-green-500"></div>
          <span className="text-neutral-600">50-100% 正常范围</span>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="w-4 h-4 rounded-full bg-orange-400"></div>
          <span className="text-neutral-600">超100% 或 低于50%</span>
        </div>
      </div>
    </div>
  );
};
