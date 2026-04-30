import { useState } from 'react';
import { UserProfile } from '@/types';
import { defaultUserProfile, calculateBMI, getBMICategory, calculateNutritionGoals, activityLevelDescriptions, goalDescriptions } from '@/data/defaults';
import { Scale, User, Target, Activity, ChevronDown, Info } from 'lucide-react';

interface BMICalculatorProps {
  onProfileUpdate?: (profile: UserProfile) => void;
  initialProfile?: UserProfile;
}

export const BMICalculator: React.FC<BMICalculatorProps> = ({
  onProfileUpdate,
  initialProfile,
}) => {
  const [profile, setProfile] = useState<UserProfile>(initialProfile || defaultUserProfile);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const bmi = calculateBMI(profile.height, profile.weight);
  const bmiCategory = getBMICategory(bmi);
  const nutritionGoals = calculateNutritionGoals(profile);

  const handleUpdate = (field: keyof UserProfile, value: string | number) => {
    const newProfile = { ...profile, [field]: value };
    setProfile(newProfile);
    onProfileUpdate?.(newProfile);
  };

  const getBMIProgress = () => {
    if (bmi < 18.5) return (bmi / 18.5) * 50;
    if (bmi < 24) return 50 + ((bmi - 18.5) / (24 - 18.5)) * 30;
    if (bmi < 28) return 80 + ((bmi - 24) / (28 - 24)) * 10;
    return Math.min(90 + ((bmi - 28) / 10) * 10, 100);
  };

  const bmiProgress = getBMIProgress();

  return (
    <div className="bg-white rounded-2xl p-4 shadow-card space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-neutral-800 flex items-center gap-2">
          <Scale className="w-5 h-5 text-primary-500" />
          个人健康评估
        </h3>
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700
            transition-colors"
        >
          <span>{showAdvanced ? '收起' : '展开设置'}</span>
          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showAdvanced ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <div className={`
        p-4 rounded-xl
        ${bmi < 18.5 ? 'bg-blue-50 border border-blue-200' : ''}
        ${bmi >= 18.5 && bmi < 24 ? 'bg-primary-50 border border-primary-200' : ''}
        ${bmi >= 24 && bmi < 28 ? 'bg-warning-50 border border-warning-200' : ''}
        ${bmi >= 28 ? 'bg-danger-50 border border-danger-200' : ''}
      `}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-neutral-500 mb-0.5">当前 BMI</p>
            <p className={`text-3xl font-bold ${bmiCategory.color}`}>
              {bmi.toFixed(1)}
            </p>
          </div>
          <div className="text-right">
            <p className={`font-semibold text-sm ${bmiCategory.color}`}>
              {bmiCategory.category}
            </p>
            <p className="text-xs text-neutral-500 max-w-32 mt-1">
              {bmiCategory.description}
            </p>
          </div>
        </div>

        <div className="relative h-3 bg-neutral-200 rounded-full overflow-hidden">
          <div className="absolute inset-y-0 left-0 w-[50%] bg-blue-300" />
          <div className="absolute inset-y-0 left-[50%] w-[30%] bg-primary-400" />
          <div className="absolute inset-y-0 left-[80%] w-[10%] bg-warning-400" />
          <div className="absolute inset-y-0 left-[90%] w-[10%] bg-danger-400" />
          
          <div
            className="absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-white rounded-full
              shadow-lg border-2 border-neutral-800 transition-all duration-300"
            style={{ left: `calc(${bmiProgress}% - 10px)` }}
          />
        </div>

        <div className="flex justify-between mt-1.5 text-xs text-neutral-500">
          <span>偏瘦</span>
          <span className="text-primary-600 font-medium">正常</span>
          <span>超重</span>
          <span>肥胖</span>
        </div>
      </div>

      {showAdvanced && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1 text-xs font-medium text-neutral-600 mb-1.5">
                <User className="w-3.5 h-3.5" />
                年龄
              </label>
              <input
                type="number"
                value={profile.age}
                onChange={(e) => handleUpdate('age', parseInt(e.target.value) || 0)}
                min="1"
                max="120"
                className="w-full px-3 py-2 rounded-lg border border-neutral-200
                  focus:outline-none focus:ring-2 focus:ring-primary-500/20
                  focus:border-primary-500 transition-all text-sm"
              />
            </div>

            <div>
              <label className="flex items-center gap-1 text-xs font-medium text-neutral-600 mb-1.5">
                <User className="w-3.5 h-3.5" />
                性别
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => handleUpdate('gender', 'male')}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all
                    ${profile.gender === 'male'
                      ? 'bg-primary-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }
                  `}
                >
                  男
                </button>
                <button
                  onClick={() => handleUpdate('gender', 'female')}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all
                    ${profile.gender === 'female'
                      ? 'bg-primary-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }
                  `}
                >
                  女
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1 text-xs font-medium text-neutral-600 mb-1.5">
                <Scale className="w-3.5 h-3.5" />
                身高 (cm)
              </label>
              <input
                type="number"
                value={profile.height}
                onChange={(e) => handleUpdate('height', parseInt(e.target.value) || 0)}
                min="100"
                max="250"
                className="w-full px-3 py-2 rounded-lg border border-neutral-200
                  focus:outline-none focus:ring-2 focus:ring-primary-500/20
                  focus:border-primary-500 transition-all text-sm"
              />
            </div>

            <div>
              <label className="flex items-center gap-1 text-xs font-medium text-neutral-600 mb-1.5">
                <Scale className="w-3.5 h-3.5" />
                体重 (kg)
              </label>
              <input
                type="number"
                value={profile.weight}
                onChange={(e) => handleUpdate('weight', parseInt(e.target.value) || 0)}
                min="30"
                max="300"
                className="w-full px-3 py-2 rounded-lg border border-neutral-200
                  focus:outline-none focus:ring-2 focus:ring-primary-500/20
                  focus:border-primary-500 transition-all text-sm"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1 text-xs font-medium text-neutral-600 mb-1.5">
              <Activity className="w-3.5 h-3.5" />
              活动水平
              <Info className="w-3 h-3 text-neutral-400" />
            </label>
            <select
              value={profile.activityLevel}
              onChange={(e) => handleUpdate('activityLevel', e.target.value as UserProfile['activityLevel'])}
              className="w-full px-3 py-2 rounded-lg border border-neutral-200
                focus:outline-none focus:ring-2 focus:ring-primary-500/20
                focus:border-primary-500 transition-all text-sm bg-white"
            >
              {Object.entries(activityLevelDescriptions).map(([key, value]) => (
                <option key={key} value={key}>
                  {value.label} - {value.description}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-1 text-xs font-medium text-neutral-600 mb-1.5">
              <Target className="w-3.5 h-3.5" />
              目标
            </label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(goalDescriptions).map(([key, value]) => (
                <button
                  key={key}
                  onClick={() => handleUpdate('goal', key as UserProfile['goal'])}
                  className={`
                    p-2 rounded-lg text-xs font-medium transition-all text-center
                    ${profile.goal === key
                      ? 'bg-primary-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }
                  `}
                >
                  <div className="font-semibold">{value.label}</div>
                  <div className="text-xs opacity-70 mt-0.5">{value.description.split('，')[0]}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-primary-50 rounded-xl border border-primary-200">
            <p className="text-xs font-medium text-primary-700 mb-2">
              🎯 根据您的情况，推荐营养目标
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex justify-between bg-white/50 p-1.5 rounded-lg">
                <span className="text-neutral-600">热量</span>
                <span className="font-semibold text-primary-700">{nutritionGoals.calories} kcal</span>
              </div>
              <div className="flex justify-between bg-white/50 p-1.5 rounded-lg">
                <span className="text-neutral-600">蛋白质</span>
                <span className="font-semibold text-primary-700">{nutritionGoals.protein}g</span>
              </div>
              <div className="flex justify-between bg-white/50 p-1.5 rounded-lg">
                <span className="text-neutral-600">脂肪</span>
                <span className="font-semibold text-primary-700">{nutritionGoals.fat}g</span>
              </div>
              <div className="flex justify-between bg-white/50 p-1.5 rounded-lg">
                <span className="text-neutral-600">碳水</span>
                <span className="font-semibold text-primary-700">{nutritionGoals.carbs}g</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
