import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant = 'gold' | 'navy' | 'glass' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  children: ReactNode;
  href?: string;
  to?: string;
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
  to,
  variant = 'gold',
  size = 'md',
  icon,
  className = '',
  external = false,
  ariaLabel,
  onClick,
}: ButtonProps) {
  const classes = `btn btn--${variant} btn--${size}${className ? ` ${className}` : ''}`;
  const content = (
    <>
      {icon ? <span className="btn__icon" aria-hidden="true">{icon}</span> : null}
      <span>{children}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} aria-label={ariaLabel} onClick={onClick}>
        {content}
      </Link>
    );
  }

  return (
    <a
      href={href ?? '#'}
      className={classes}
      aria-label={ariaLabel}
      onClick={onClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {content}
    </a>
  );
}
