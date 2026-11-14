import React from 'react';
import * as LucideIcons from 'lucide-react';

interface CategoryIconProps {
  name: string;
  className?: string;
  size?: number;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ name, className = 'w-4 h-4', size }) => {
  // @ts-expect-error Lucide icons indexed dynamically
  const IconComponent = LucideIcons[name] || LucideIcons.Folder;

  return <IconComponent className={className} size={size} />;
};
