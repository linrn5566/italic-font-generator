import {
  Globe2,
  Lock,
  PenLine,
  RotateCcw,
  Sparkles,
  Wand2,
  type LucideIcon,
} from 'lucide-react';

import { tDynamic } from '@/core/i18n/dynamic';
import { cn } from '@/lib/utils';
import { m } from '@/paraglide/messages.js';

export function Features() {
  const features: { key: string; icon: LucideIcon }[] = [
    { key: 'multilang', icon: Globe2 },
    { key: 'styles', icon: Sparkles },
    { key: 'reverse', icon: RotateCcw },
    { key: 'everywhere', icon: PenLine },
    { key: 'private', icon: Lock },
    { key: 'free', icon: Wand2 },
  ];

  return (
    <section id="features" className="px-4 py-20 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 max-w-2xl">
          <h2 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            {m['landing.features.title']()}
          </h2>
          <p className="text-muted-foreground mt-4">
            {m['landing.features.description']()}
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ key, icon: Icon }) => (
            <div
              key={key}
              className={cn(
                'group border-border bg-card hover:border-foreground/20 relative flex flex-col gap-4 rounded-2xl border p-6 transition-all hover:shadow-sm',
                key === 'multilang' && 'lg:col-span-2 lg:row-span-2 lg:p-8',
                key === 'styles' && 'lg:col-span-2',
                key === 'reverse' && 'lg:col-span-2'
              )}
            >
              <div className="bg-muted text-foreground/80 group-hover:bg-foreground group-hover:text-background inline-flex size-10 items-center justify-center rounded-xl transition-colors">
                <Icon className="size-5" strokeWidth={1.75} />
              </div>
              <div className="space-y-2">
                <h3 className="font-medium">
                  {tDynamic(`landing.features.${key}.title`)}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {tDynamic(`landing.features.${key}.description`)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
