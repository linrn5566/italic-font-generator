import { toItalicPlain } from '@/lib/text-styles';
import { cn } from '@/lib/utils';
import { m } from '@/paraglide/messages.js';
import { buttonVariants } from '@/components/ui/button';
import { DotPattern } from '@/components/ui/dot-pattern';

export function Hero() {
  const sample = 'ItalicFont 你好 123';

  return (
    <section className="relative isolate overflow-hidden px-4 pt-16 pb-10 sm:pt-20 sm:pb-14">
      <DotPattern
        className={cn(
          '[mask-image:radial-gradient(ellipse_at_center,white,transparent_75%)]',
          'text-foreground/15'
        )}
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="max-w-xl space-y-6">
          <h1 className="text-foreground pb-1 font-serif text-4xl leading-[1.1] font-normal tracking-tight italic sm:text-5xl lg:text-6xl">
            {m['landing.hero.headline']()}
          </h1>
          <p className="text-muted-foreground max-w-lg text-base leading-relaxed sm:text-lg">
            {m['landing.hero.subheadline']()}
          </p>
          <a
            href="#converter"
            className={cn(
              buttonVariants({ size: 'lg' }),
              'h-11 rounded-full px-6'
            )}
          >
            {m['landing.hero.cta']()}
          </a>
        </div>

        <div className="border-border bg-card/80 relative rounded-2xl border p-4 shadow-sm backdrop-blur sm:p-5">
          <div className="border-border bg-background rounded-xl border p-4">
            <p className="text-muted-foreground mb-3 text-sm">
              {m['landing.hero.preview_label']()}
            </p>
            <p className="text-2xl leading-relaxed break-words italic sm:text-3xl">
              {toItalicPlain(sample)}
            </p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div className="bg-primary/10 text-primary rounded-xl p-3">
              {m['landing.hero.chip_styles']()}
            </div>
            <div className="bg-secondary rounded-xl p-3">
              {m['landing.hero.chip_reverse']()}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
