"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"
import { useAuth } from "@/hooks/use-auth"
import { Menu, X, Leaf, LogOut, Home, User, FolderSearch, ChevronRight, Sparkles, ExternalLink, MessageSquare, Settings, Shield, Info, LayoutDashboard } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

const Logo = () => (
  <Link href="/" className="flex items-center gap-2 group shrink-0">
    <div className="relative">
      <Leaf className="h-6 w-6 text-[#16a34a] transition-transform group-hover:scale-110" />
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          repeatType: "reverse",
        }}
        className="absolute inset-0 bg-[#16a34a] rounded-full blur-lg -z-10 opacity-30"
      />
    </div>
    <motion.span
      className="text-xl font-bold bg-gradient-to-r from-green-500 to-emerald-700 dark:from-green-400 dark:to-emerald-600 text-transparent bg-clip-text hidden md:inline"
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.2 }}
    >
      Leaf-Lens
    </motion.span>
  </Link>
)

export function Header() {
  const [isAdmin, setIsAdmin] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()

  useEffect(() => {
    if (user) {
      const adminStatus = localStorage.getItem('isAdmin')
      setIsAdmin(adminStatus === 'true')
    } else {
      setIsAdmin(false)
    }
  }, [user])

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/identify", label: "Identify Plant", icon: FolderSearch },
    { href: "/about", label: "About", icon: User },
    { href: "/feedback", label: "Feedback", icon: MessageSquare },
  ]

  if (user) {
    navLinks.push({ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard })
    navLinks.push({ href: "/settings", label: "Settings", icon: Settings })

    if (isAdmin) {
      navLinks.push({ href: "/admin", label: "Admin", icon: Shield })
    }
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="container flex items-center justify-between py-2 px-4 max-w-7xl mx-auto h-16">
        {/* Left Side: Logo */}
        <div className="flex-1 flex justify-start">
          <Logo />
        </div>

        {/* Center: Navigation Links */}
        <div className="flex items-center space-x-1 lg:space-x-3 overflow-x-auto no-scrollbar mx-2 py-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-sm transition-all whitespace-nowrap",
                  isActive
                    ? "bg-[#16a34a] text-white shadow-sm font-bold scale-105"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-700 font-medium"
                )}
                onClick={(e) => {
                  if (link.href === '/identify' && !user) {
                    e.preventDefault();
                    router.push('/login');
                  }
                }}
              >
                <Icon className={cn("w-4 h-4", isActive ? "text-white" : "text-gray-400")} />
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Side: Auth, Toggle, and Right Logo */}
        <div className="flex-1 flex items-center justify-end space-x-3">
          <ModeToggle />

          {user ? (
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="h-9 px-3 border-gray-200 text-gray-600 font-medium hover:bg-gray-50 flex items-center gap-1.5 rounded-md"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden md:inline">Logout</span>
            </Button>
          ) : (
            <div className="flex items-center space-x-2">
              <Button asChild variant="ghost" size="sm" className="font-bold text-gray-600">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild size="sm" className="bg-[#16a34a] hover:bg-[#15803d] text-white font-bold rounded-xl px-4">
                <Link href="/signup">Sign Up</Link>
              </Button>
            </div>
          )}

          <Logo />
        </div>
      </div>
    </header>
  );
}
