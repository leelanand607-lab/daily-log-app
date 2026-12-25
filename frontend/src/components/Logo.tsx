import { Link } from 'react-router-dom';

export function Logo({ to = '/', size = 'md' }: { to?: string; size?: 'sm' | 'md' }) {
  const textSize = size === 'sm' ? 'text-sm' : 'text-base';
  return (
    <Link to={to} className="inline-flex items-center gap-2 select-none group">
      <span className="w-2.5 h-2.5 bg-[#FF1F2D] inline-block shrink-0" />
      <span className={`${textSize} font-bold tracking-[0.18em] text-white uppercase font-mono`}>
        DAYLOG
      </span>
    </Link>
  );
}
