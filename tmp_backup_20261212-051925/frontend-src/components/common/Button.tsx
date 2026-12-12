import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant =
  | 'gold'
  | 'navy'
  | 'glass'
  | 'outline'
  | 'ghost'
  | 'candy'
  | 'chocolate'
  | 'medical'
  | 'green'
  | 'pearl';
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
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  loading?: boolean;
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
  type = 'button',
  disabled = false,
  loading = false,
}: ButtonProps) {
  const classes = [
    'btn',
    `btn--${variant}`,
    `btn--${size}`,
    loading ? 'is-loading' : '',
    disabled ? 'is-disabled' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {loading ? <span className="btn__spinner" aria-hidden="true" /> : null}
      {!loading && icon ? (
        <span className="btn__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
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

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        aria-label={ariaLabel}
        onClick={onClick}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {content}
    </button>
  );
}
