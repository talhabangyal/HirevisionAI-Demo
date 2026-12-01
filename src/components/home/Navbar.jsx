'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { Icon } from '@iconify/react';
import { apiFetch } from '@/components/common/apiFetch';

export default function Navbar({ onOpenDemo }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [authCompany, setAuthCompany] = useState(null);
  const profileRef = useRef(null);

  const pathname = usePathname();
  const router = useRouter();

  const navLinks = [
    { label: 'Products', href: '/#products', isAnchor: true },
    { label: 'About', href: '/pages/about', isAnchor: false },
    { label: 'Team', href: '/#team', isAnchor: true },
    { label: 'FAQ', href: '/pages/faq', isAnchor: false },
    { label: 'Contact', href: '/pages/contact', isAnchor: false },
  ];

  useEffect(() => {
    let active = true;
    apiFetch('/api/auth/me', { skipAuthRedirect: true, retries: 0 }).then((res) => {
      if (!active) return;
      if (res.ok && res.data?.authenticated && res.data?.user) {
        setAuthUser(res.data.user);
        setAuthCompany(res.data.company || null);
      } else {
        setAuthUser(null);
        setAuthCompany(null);
      }
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST', skipAuthRedirect: true, retries: 0 });
    setAuthUser(null);
    setAuthCompany(null);
    setProfileOpen(false);
    setMobileMenuOpen(false);
    router.refresh();
  };

  const handleNavClick = (link) => {
    setMobileMenuOpen(false);
    if (link.isAnchor) {
      if (pathname === '/') {
        const id = link.href.replace('/#', '');
        const elem = document.getElementById(id);
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      router.push(link.href);
    } else {
      router.push(link.href);
    }
  };

  const dashboardHref =
    authUser?.role === 'CANDIDATE' ? '/interview' : '/company/dashboard';
  const dashboardLabel =
    authUser?.role === 'CANDIDATE' ? 'Interview Portal' : 'Company Dashboard';
  const fullName = authUser ? `${authUser.firstName} ${authUser.lastName}` : '';
  const avatarSrc = authUser?.avatarUrl || '/company-profile/company-avatar-1.svg';

  return (
    <header className="w-full bg-white/95 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100">
      <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group cursor-pointer">
          <span className="text-xl sm:text-2xl font-black tracking-tight text-[#1646E5] uppercase font-sans">
            HIREVISION
          </span>
          <span className="w-2 h-2 rounded-full bg-[#FF5412] -ml-0.5 mt-2 animate-pulse" />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => handleNavClick(link)}
              className={`text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer ${
                pathname === link.href
                  ? 'text-[#1646E5] font-bold'
                  : 'text-slate-700 hover:text-[#1646E5]'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Right CTA & Auth/Profile */}
        <div className="hidden md:flex items-center gap-4">
          {authUser ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-colors cursor-pointer"
              >
                <Image
                  src={avatarSrc}
                  alt={fullName}
                  width={32}
                  height={32}
                  className="w-7 h-7 rounded-full object-cover border border-slate-200"
                />
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-900 leading-tight">{fullName}</p>
                  <p className="text-[10px] font-medium text-slate-500 leading-tight">
                    {authCompany?.name || authUser.role}
                  </p>
                </div>
                <Icon
                  icon="solar:alt-arrow-down-linear"
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                    profileOpen ? 'rotate-180 text-[#1646E5]' : ''
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900 truncate">{fullName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{authUser.email}</p>
                  </div>
                  <div className="p-2 space-y-1">
                    <Link
                      href={dashboardHref}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 hover:text-[#1646E5] hover:bg-blue-50/70"
                    >
                      <Icon icon="solar:widget-5-bold" className="w-4 h-4 text-[#1646E5]" />
                      <span>{dashboardLabel}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Icon icon="solar:logout-2-linear" className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="text-xs sm:text-[13px] font-semibold text-slate-700 hover:text-[#1646E5] transition-colors cursor-pointer"
            >
              Log In
            </Link>
          )}

          <button
            onClick={() => (onOpenDemo ? onOpenDemo('navbar-contact') : router.push('/pages/contact'))}
            className="bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-xl shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer"
          >
            Book a Demo
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-2">
          {authUser ? (
            <Link
              href={dashboardHref}
              className="text-xs font-bold text-[#1646E5] bg-blue-50 border border-blue-200 px-2.5 py-1.5 rounded-lg"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/auth/login"
              className="text-xs font-semibold text-slate-700 hover:text-[#1646E5] px-2 py-1"
            >
              Log In
            </Link>
          )}
          <button
            onClick={() => (onOpenDemo ? onOpenDemo('navbar-contact') : router.push('/pages/contact'))}
            className="bg-[#1646E5] text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
          >
            Demo
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-700 hover:text-[#1646E5]"
            aria-label="Toggle menu"
          >
            <Icon
              icon={mobileMenuOpen ? 'solar:close-square-linear' : 'solar:hamburger-menu-linear'}
              className="w-6 h-6"
            />
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-3 shadow-lg">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => handleNavClick(link)}
              className="block w-full text-left py-2 text-sm font-semibold text-slate-700 hover:text-[#1646E5]"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
            {authUser ? (
              <div className="flex items-center gap-3">
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs font-bold text-[#1646E5] hover:underline"
                >
                  {dashboardLabel}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                href="/auth/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-slate-700 hover:text-[#1646E5]"
              >
                Log In
              </Link>
            )}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenDemo) onOpenDemo('mobile-contact');
                else router.push('/pages/contact');
              }}
              className="bg-[#1646E5] text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              Book a Demo
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
