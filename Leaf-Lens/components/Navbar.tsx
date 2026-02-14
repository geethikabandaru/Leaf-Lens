'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Leaf, Info, MessageSquare, LayoutDashboard, Settings, LogOut, User } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Identify Plant', href: '/identify', icon: Leaf },
    { name: 'About', href: '/about', icon: Info },
    { name: 'Feedback', href: '/feedback', icon: MessageSquare },
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <nav className="bg-white border-b border-gray-100 px-4 py-2 flex justify-between items-center sticky top-0 z-50">
      <div className="flex items-center space-x-1 lg:space-x-4">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${isActive
                  ? 'bg-green-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
              <span className="hidden md:inline">{link.name}</span>
            </Link>
          );
        })}
      </div>

      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center text-white cursor-pointer hover:opacity-90 transition-opacity">
          <User className="w-5 h-5" />
        </div>
        <Link
          href="/logout"
          className="flex items-center space-x-1 px-3 py-1.5 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50 border border-gray-200"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </Link>
      </div>
    </nav>
  );
}
