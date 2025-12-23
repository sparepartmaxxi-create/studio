import { cn } from '@/lib/utils';
import type { SVGProps } from 'react';

export default function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <div className="flex items-center gap-2" >
      <svg
        width="120"
        height="40"
        viewBox="0 0 200 60"
        xmlns="http://www.w3.org/2000/svg"
        className={cn('text-primary', props.className)}
        fill="currentColor"
      >
        <title>Maxxi Logo</title>
        <text
          fontFamily="Arial, sans-serif"
          fontSize="48"
          fontWeight="bold"
          y="45"
          className="font-headline"
        >
          <tspan x="0">MA</tspan>
          <tspan x="78">XX</tspan>
          <tspan x="145">I</tspan>
        </text>
        <g transform="translate(0, 50)">
          <rect y="0" width="22" height="2" />
          <rect y="4" width="22" height="2" />
          <rect y="8" width="22" height="2" />

          <rect x="25" y="0" width="22" height="2" />
          <rect x="25" y="4" width="22" height="2" />
          <rect x="25" y="8" width="22" height="2" />
        </g>
        <g transform="translate(170, 30)">
          <rect y="10" width="10" height="2" />
          <rect y="14" width="10" height="2" />
          <rect y="18" width="10" height="2" />
        </g>
      </svg>
    </div>
  );
}
