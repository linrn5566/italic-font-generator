import { tDynamic } from '@/core/i18n/dynamic';
import { m } from '@/paraglide/messages.js';

const STEPS = ['step1', 'step2', 'step3'] as const;

export function HowItWorks() {
  return (
    <section className="px-4 py-16 sm:py-20">
      <div className="bg-primary/5 mx-auto max-w-5xl rounded-2xl p-5 sm:p-8">
        <div className="mb-8 max-w-2xl">
          <h2 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            {m['landing.how_it_works.title']()}
          </h2>
          <p className="text-muted-foreground mt-3">
            {m['landing.how_it_works.description']()}
          </p>
        </div>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((key, i) => (
            <li
              key={key}
              className="border-border bg-background rounded-xl border p-4"
            >
              <div className="text-primary bg-primary/10 mb-3 flex size-8 items-center justify-center rounded-full text-sm font-medium">
                {i + 1}
              </div>
              <h3 className="font-medium">
                {tDynamic(`landing.how_it_works.${key}.title`)}
              </h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                {tDynamic(`landing.how_it_works.${key}.description`)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
