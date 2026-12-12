import type { ElementType, ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  wide?: boolean;
}

export function Container({ children, className = '', as: Tag = 'div', wide = false }: ContainerProps) {
  return <Tag className={`container${wide ? ' container--wide' : ''}${className ? ` ${className}` : ''}`}>{children}</Tag>;
}
