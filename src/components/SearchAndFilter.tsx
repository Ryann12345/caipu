import { Search, X, Filter } from 'lucide-react';
import { FoodCategory } from '@/types';
import { useState } from 'react';

interface SearchAndFilterProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string | null;
  onCategoryChange: (category: string | null) => void;
}

const categories: { value: FoodCategory | 'all'; label: string; icon: string }[] = [
  { value: 'all', label: '全部', icon: '🍽️' },
  { value: 'vegetable', label: '蔬菜', icon: '🥬' },
  { value: 'fruit', label: '水果', icon: '🍎' },
  { value: 'protein', label: '蛋白质', icon: '🥩' },
  { value: 'seafood', label: '海鲜', icon: '🦐' },
  { value: 'grain', label: '谷物', icon: '🍚' },
  { value: 'dairy', label: '乳制品', icon: '🥛' },
  { value: 'nut', label: '坚果', icon: '🥜' },
];

export const SearchAndFilter: React.FC<SearchAndFilterProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
        
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="搜索食材名称或标签..."
          className="w-full pl-10 pr-10 py-3 rounded-xl border border-neutral-200
            bg-white text-neutral-800 placeholder:text-neutral-400
            focus:outline-none focus:ring-2 focus:ring-primary-500/20
            focus:border-primary-500 transition-all duration-200
            shadow-sm"
        />
        
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1
              hover:bg-neutral-100 rounded-full transition-colors"
          >
            <X className="w-4 h-4 text-neutral-400" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className={`
            flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium
            transition-all duration-200
            ${isFilterOpen 
              ? 'bg-primary-100 text-primary-700' 
              : 'bg-white text-neutral-600 border border-neutral-200 hover:border-neutral-300'
            }
          `}
        >
          <Filter className="w-4 h-4" />
          <span>筛选</span>
        </button>
        
        <div className="flex-1 flex gap-1.5 overflow-x-auto pb-1">
          {categories.slice(0, 4).map((category) => (
            <button
              key={category.value}
              onClick={() => onCategoryChange(category.value === 'all' ? null : category.value)}
              className={`
                flex items-center gap-1 px-3 py-1.5 rounded-full text-sm whitespace-nowrap
                transition-all duration-200
                ${(category.value === 'all' && !selectedCategory) || selectedCategory === category.value
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'bg-white text-neutral-600 border border-neutral-200 hover:border-primary-300 hover:text-primary-600'
                }
              `}
            >
              <span>{category.icon}</span>
              <span>{category.label}</span>
            </button>
          ))}
        </div>
      </div>

      {isFilterOpen && (
        <div className="p-3 bg-white rounded-xl border border-neutral-200 animate-fade-in">
          <p className="text-xs font-medium text-neutral-500 mb-2">更多分类</p>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((category) => (
              <button
                key={category.value}
                onClick={() => {
                  onCategoryChange(category.value === 'all' ? null : category.value);
                  setIsFilterOpen(false);
                }}
                className={`
                  flex items-center gap-1 px-3 py-1.5 rounded-full text-sm
                  transition-all duration-200
                  ${(category.value === 'all' && !selectedCategory) || selectedCategory === category.value
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'bg-neutral-50 text-neutral-600 border border-neutral-200 hover:border-primary-300 hover:text-primary-600'
                  }
                `}
              >
                <span>{category.icon}</span>
                <span>{category.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
