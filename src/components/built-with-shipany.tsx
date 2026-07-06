import { envConfigs } from '@/config';
import { cn } from '@/lib/utils';

function getHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export function BuiltWithShipAny({ className }: { className?: string }) {
  const utm = encodeURIComponent(getHostname(envConfigs.app_url));
  const href = `https://shipany.ai/?utm_source=${utm}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'border-border bg-secondary text-secondary-foreground hover:bg-secondary/80 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
        className
      )}
    >
      <span>Built with</span>
      <span>ShipAny</span>
    </a>
  );
}
