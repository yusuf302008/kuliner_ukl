'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { ShoppingCart, ChefHat, LogOut, LayoutDashboard, UtensilsCrossed, ClipboardList, User } from 'lucide-react';
import clsx from 'clsx';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navLinks = isAdmin
    ? [
        { href: '/admin/orders', label: 'Pesanan', icon: ClipboardList },
        { href: '/admin/menus', label: 'Menu', icon: UtensilsCrossed },
        { href: '/admin/categories', label: 'Kategori', icon: LayoutDashboard },
      ]
    : [
        { href: '/menu', label: 'Menu', icon: UtensilsCrossed },
        { href: '/orders', label: 'Pesanan Saya', icon: ClipboardList },
      ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center group-hover:bg-brand-700 transition-colors">
            <ChefHat className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-lg text-gray-900">Kuliner</span>
        </Link>

        {/* Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                pathname.startsWith(href)
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {!isAdmin && (
            <Link
              href="/cart"
              className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors"
              title="Keranjang"
            >
              <ShoppingCart className="w-5 h-5 text-gray-700" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-brand-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>
          )}

          {user && (
            <div className="flex items-center gap-2 pl-2 border-l border-gray-100">
              <div className="hidden sm:flex items-center gap-1.5">
                <div className="w-7 h-7 bg-brand-100 rounded-full flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-brand-700" />
                </div>
                <span className="text-sm text-gray-700 font-medium">{user.name.split(' ')[0]}</span>
                {isAdmin && (
                  <span className="badge bg-brand-100 text-brand-700">Admin</span>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl hover:bg-red-50 hover:text-red-600 text-gray-500 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden flex border-t border-gray-100">
        {navLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              'flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors',
              pathname.startsWith(href) ? 'text-brand-600' : 'text-gray-500'
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        ))}
        {!isAdmin && (
          <Link
            href="/cart"
            className={clsx(
              'flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium relative',
              pathname === '/cart' ? 'text-brand-600' : 'text-gray-500'
            )}
          >
            <ShoppingCart className="w-4 h-4" />
            Keranjang
            {totalItems > 0 && (
              <span className="absolute top-1.5 right-1/4 w-4 h-4 bg-brand-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
        )}
      </div>
    </header>
  );
}
