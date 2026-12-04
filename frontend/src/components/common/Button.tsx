import type { ReactNode } from 'react';

type ButtonVariant = 'gold' | 'navy' | 'glass' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  children: ReactNode;
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  className?: string;
  external?: boolean;
  ariaLabel?: string;
  onClick?: () => void;
}

export function Button({
  children,
  href,
  variant = 'gold',
  size = 'md',
  icon,
  className = '',
  external = false,
  ariaLabel,
  onClick,
}: ButtonProps) {
  return (
    <a
      href={href}
      className={`btn btn--${variant} btn--${size}${className ? ` ${className}` : ''}`}
      aria-label={ariaLabel}
      onClick={onClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {icon ? <span className="btn__icon" aria-hidden="true">{icon}</span> : null}
      <span>{children}</span>
    </a>
  );
}
