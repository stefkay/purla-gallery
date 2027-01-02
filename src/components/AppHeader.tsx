import Link from 'next/link';
import { useTranslation } from '@/utils/translation';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import Logo from '@/components/Logo';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import type { AnnouncementSnapshot } from '@/utils/announcement';
import AnnouncementBar from './AnnouncementBar';

type AppHeaderProps = {
  className?: string;
  announcementSnapshot?: AnnouncementSnapshot | null;
};

// Matches Tailwind's existing md breakpoint for the desktop header.
const desktopMedia = '(min-width: 768px)';

export default function AppHeader({ className = '', announcementSnapshot }: AppHeaderProps) {
  const t = useTranslation();
  const { pathname, events } = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const menuDialog = useRef<HTMLDialogElement>(null);
  const desktopNav = useRef<HTMLElement>(null);

  const links = [
    { href: '/', label: t.home, current: pathname === '/' ? 'page' : undefined },
    {
      href: '/gallery',
      label: t.gallery,
      current:
        pathname === '/gallery'
          ? 'page'
          : pathname.startsWith('/gallery/')
            ? 'location'
            : undefined,
    },
    { href: '/contact', label: t.contact, current: pathname === '/contact' ? 'page' : undefined },
  ] as const;

  useEffect(() => {
    const element = header.current;
    if (!element) return;
    const root = document.documentElement;
    const update = () =>
      root.style.setProperty('--sticky-header-height', `${element.offsetHeight}px`);
    update();
    // Includes wrapping promotional messages, not just the fixed logo row.
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--sticky-header-height');
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia(desktopMedia);
    const closeOnNavigation = () => menuDialog.current?.close();
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches && menuDialog.current?.open) menuDialog.current.close();
    };
    media.addEventListener('change', closeOnDesktop);
    events.on('routeChangeStart', closeOnNavigation);
    return () => {
      media.removeEventListener('change', closeOnDesktop);
      events.off('routeChangeStart', closeOnNavigation);
    };
  }, [events]);

  const openMenu = () => {
    if (!menuDialog.current || menuDialog.current.open) return;
    menuDialog.current.showModal();
    setIsMenuOpen(true);
    closeButton.current?.focus();
  };

  const closeMenu = () => menuDialog.current?.close();

  const handleClose = () => {
    setIsMenuOpen(false);
    if (window.matchMedia(desktopMedia).matches) {
      // The trigger is hidden at desktop widths. Restore focus to a visible link.
      const target =
        desktopNav.current?.querySelector<HTMLElement>('[aria-current]') ??
        desktopNav.current?.querySelector<HTMLElement>('a');
      target?.focus({ preventScroll: true });
    } else {
      menuButton.current?.focus({ preventScroll: true });
    }
  };

  return (
    <header ref={header} className={`site-header ${className}`}>
      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>
      <AnnouncementBar initialSnapshot={announcementSnapshot} />
      <div className="header-inner">
        <Link href="/" className="header-logo">
          <Logo />
        </Link>

        <nav ref={desktopNav} aria-label={t.primaryNav} className="header-nav">
          {links.map(({ href, label, current }) => (
            <Link key={href} href={href} aria-current={current} className="header-nav-link">
              {label}
            </Link>
          ))}
        </nav>

        <div className="header-tools">
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>

        <button
          ref={menuButton}
          id="menu-button"
          type="button"
          aria-haspopup="dialog"
          aria-controls="mobile-menu"
          aria-expanded={isMenuOpen}
          aria-label={t.openMenu}
          className="menu-toggle"
          onClick={openMenu}
        >
          <span aria-hidden="true" className="menu-line -translate-y-1.5" />
          <span aria-hidden="true" className="menu-line translate-y-1.5" />
        </button>
      </div>

      {/* A native modal keeps the rest of the page inert, including for assistive technology. */}
      <dialog
        ref={menuDialog}
        id="mobile-menu"
        className="mobile-menu"
        aria-label={t.mobileNav}
        onClose={handleClose}
      >
        <div className="header-inner shrink-0">
          <Link href="/" className="header-logo" onNavigate={closeMenu}>
            <Logo />
          </Link>
          <button
            ref={closeButton}
            type="button"
            className="menu-toggle"
            aria-label={t.closeMenu}
            onClick={closeMenu}
          >
            <span aria-hidden="true" className="menu-line rotate-45" />
            <span aria-hidden="true" className="menu-line -rotate-45" />
          </button>
        </div>
        <div className="mobile-menu-content">
          <nav aria-label={t.primaryNav} className="mobile-menu-nav">
            {links.map(({ href, label, current }) => (
              <Link
                key={href}
                href={href}
                onNavigate={closeMenu}
                aria-current={current}
                className="mobile-menu-link"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="mobile-menu-tools">
            <LanguageSwitcher onNavigate={closeMenu} />
            <ThemeSwitcher />
          </div>
        </div>
      </dialog>
    </header>
  );
}
