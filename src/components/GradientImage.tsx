import { FoodCategory } from '@/types';
import React from 'react';

interface GradientImageProps {
  category?: FoodCategory;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  image?: string;
}

const categoryGradients: Record<FoodCategory, {
  gradient: string;
  icon: string;
  textColor: string;
}> = {
  vegetable: {
    gradient: 'from-green-400 to-emerald-600',
    icon: '🥬',
    textColor: 'text-green-900',
  },
  fruit: {
    gradient: 'from-orange-400 to-red-500',
    icon: '🍎',
    textColor: 'text-orange-900',
  },
  protein: {
    gradient: 'from-red-400 to-rose-600',
    icon: '🥩',
    textColor: 'text-red-900',
  },
  grain: {
    gradient: 'from-amber-400 to-yellow-600',
    icon: '🍚',
    textColor: 'text-amber-900',
  },
  dairy: {
    gradient: 'from-blue-300 to-cyan-500',
    icon: '🥛',
    textColor: 'text-blue-900',
  },
  nut: {
    gradient: 'from-yellow-500 to-orange-600',
    icon: '🥜',
    textColor: 'text-yellow-900',
  },
  seafood: {
    gradient: 'from-cyan-400 to-teal-600',
    icon: '🦐',
    textColor: 'text-cyan-900',
  },
  other: {
    gradient: 'from-gray-400 to-slate-600',
    icon: '🍽️',
    textColor: 'text-gray-900',
  },
};

const menuGradients = [
  {
    gradient: 'from-green-400 to-emerald-600',
    icon: '🥗',
  },
  {
    gradient: 'from-red-400 to-rose-600',
    icon: '🥩',
  },
  {
    gradient: 'from-orange-400 to-amber-600',
    icon: '⚖️',
  },
  {
    gradient: 'from-teal-400 to-cyan-600',
    icon: '🫒',
  },
];

const sizeClasses: Record<string, string> = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-full aspect-square',
};

export const GradientImage: React.FC<GradientImageProps> = ({
  category = 'other',
  name,
  size = 'xl',
  className = '',
  image,
}) => {
  const config = categoryGradients[category];
  
  if (image && image.length > 0) {
    if (size === 'xl') {
      return (
        <div className={`
          relative w-full aspect-square overflow-hidden
          ${className}
        `}>
          <img
            src={image}
            alt={name || ''}
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              if (target.parentElement) {
                target.parentElement.querySelector('.fallback-placeholder')?.classList.remove('hidden');
              }
            }}
          />
          <div className="fallback-placeholder hidden absolute inset-0">
            <div className={`
              w-full h-full bg-gradient-to-br ${config.gradient}
              flex items-center justify-center
            `}>
              <div className="absolute inset-0 opacity-30">
                <div className="absolute top-4 left-4 w-20 h-20 rounded-full bg-white/20 blur-xl" />
                <div className="absolute bottom-4 right-4 w-24 h-24 rounded-full bg-white/10 blur-xl" />
              </div>
              <div className="relative z-10 text-center px-4">
                <div className="text-5xl mb-2">{config.icon}</div>
              </div>
            </div>
          </div>
          {name && (
            <div className="absolute bottom-2 left-2 right-2">
              <div className={`
                text-white font-semibold text-xs
                bg-black/40 backdrop-blur-sm
                px-2 py-1 rounded
                inline-block truncate
              `}>
                {name}
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className={`
        ${sizeClasses[size]} rounded-lg overflow-hidden
        flex-shrink-0
        ${className}
      `}>
        <img
          src={image}
          alt={name || ''}
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            if (target.parentElement) {
              target.parentElement.querySelector('.fallback-placeholder')?.classList.remove('hidden');
            }
          }}
        />
        <div className={`fallback-placeholder hidden ${sizeClasses[size]} rounded-lg overflow-hidden bg-gradient-to-br ${config.gradient} flex items-center justify-center`}>
          <span className={size === 'sm' ? 'text-lg' : size === 'md' ? 'text-xl' : 'text-2xl'}>
            {config.icon}
          </span>
        </div>
      </div>
    );
  }
  
  if (size === 'xl') {
    return (
      <div className={`
        relative w-full aspect-square overflow-hidden
        bg-gradient-to-br ${config.gradient}
        flex items-center justify-center
        ${className}
      `}>
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-4 left-4 w-20 h-20 rounded-full bg-white/20 blur-xl" />
          <div className="absolute bottom-4 right-4 w-24 h-24 rounded-full bg-white/10 blur-xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-white/5 blur-2xl" />
        </div>
        
        <div className="relative z-10 text-center px-4">
          <div className="text-5xl mb-2">{config.icon}</div>
          {name && (
            <div className={`
              text-white font-semibold text-sm
              bg-black/20 backdrop-blur-sm
              px-3 py-1 rounded-full
              inline-block
            `}>
              {name}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`
      ${sizeClasses[size]} rounded-lg overflow-hidden
      bg-gradient-to-br ${config.gradient}
      flex items-center justify-center
      flex-shrink-0
      ${className}
    `}>
      <span className={size === 'sm' ? 'text-lg' : size === 'md' ? 'text-xl' : 'text-2xl'}>
        {config.icon}
      </span>
    </div>
  );
};

interface MenuGradientImageProps {
  index?: number;
  name?: string;
  className?: string;
  image?: string;
}

export const MenuGradientImage: React.FC<MenuGradientImageProps> = ({
  index = 0,
  name,
  className = '',
  image,
}) => {
  const config = menuGradients[index % menuGradients.length];

  if (image && image.length > 0) {
    return (
      <div className={`
        relative w-full h-40 overflow-hidden
        ${className}
      `}>
        <img
          src={image}
          alt={name || ''}
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            if (target.parentElement) {
              target.parentElement.querySelector('.fallback-placeholder')?.classList.remove('hidden');
            }
          }}
        />
        <div className="fallback-placeholder hidden absolute inset-0">
          <div className={`
            w-full h-full bg-gradient-to-br ${config.gradient}
            flex items-center justify-center
          `}>
            <div className="absolute inset-0 opacity-40">
              <div className="absolute -top-4 -left-4 w-32 h-32 rounded-full bg-white/20 blur-xl" />
              <div className="absolute -bottom-4 -right-4 w-40 h-40 rounded-full bg-white/10 blur-xl" />
              <div className="absolute top-1/3 right-1/4 w-24 h-24 rounded-full bg-white/15 blur-lg" />
            </div>
            <div className="relative z-10 text-center px-6">
              <div className="text-6xl mb-3">{config.icon}</div>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        {name && (
          <div className="absolute bottom-3 left-3 right-3">
            <div className={`
              text-white font-bold text-lg
            `}>
              {name}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`
      relative w-full h-40 overflow-hidden
      bg-gradient-to-br ${config.gradient}
      flex items-center justify-center
      ${className}
    `}>
      <div className="absolute inset-0 opacity-40">
        <div className="absolute -top-4 -left-4 w-32 h-32 rounded-full bg-white/20 blur-xl" />
        <div className="absolute -bottom-4 -right-4 w-40 h-40 rounded-full bg-white/10 blur-xl" />
        <div className="absolute top-1/3 right-1/4 w-24 h-24 rounded-full bg-white/15 blur-lg" />
      </div>
      
      <div className="relative z-10 text-center px-6">
        <div className="text-6xl mb-3">{config.icon}</div>
        {name && (
          <div className={`
            text-white font-bold text-lg
            bg-black/25 backdrop-blur-sm
            px-4 py-1.5 rounded-full
            inline-block
          `}>
            {name}
          </div>
        )}
      </div>
    </div>
  );
};

interface AvatarGradientImageProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const AvatarGradientImage: React.FC<AvatarGradientImageProps> = ({
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-10 h-10 text-lg',
    md: 'w-16 h-16 text-2xl',
    lg: 'w-20 h-20 text-3xl',
  };

  return (
    <div className={`
      ${sizeClasses[size]} rounded-full overflow-hidden
      bg-gradient-to-br from-primary-400 to-primary-600
      flex items-center justify-center
      ${className}
    `}>
      <span className="text-white font-bold">👤</span>
    </div>
  );
};
