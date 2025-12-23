import { cn } from '@/lib/utils';
import { ShoppingCart } from 'lucide-react';
import type { SVGProps } from 'react';

export default function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <div className="flex items-center gap-2" >
        <div className="rounded-lg bg-primary p-2 text-primary-foreground">
            <ShoppingCart className="h-6 w-6" />
        </div>
      <h1 className={cn('font-headline text-2xl font-bold text-primary', props.className)}>
        maxxi pemalang
      </h1>
    </div>
  );
}
