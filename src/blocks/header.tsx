import { m } from '@/paraglide/messages.js';
import { SiteHeader } from '@/components/site-header';

export function Header() {
  const navLinks = [
    { href: '/#converter', label: m['landing.nav.converter']() },
    { href: '/#styles', label: m['landing.nav.styles']() },
    { href: '/#faq', label: m['landing.nav.faq']() },
  ];

  return <SiteHeader navLinks={navLinks} hideAuth />;
}
