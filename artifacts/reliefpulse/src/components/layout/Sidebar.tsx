import React from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/lib/auth';
import { useTheme } from '@/components/theme-provider';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  AlertTriangle,
  ClipboardList,
  PackageSearch,
  Warehouse,
  MapPin,
  Building2,
  Users,
  HeartHandshake,
  UserX,
  LineChart,
  FileBarChart,
  Bot,
  Bell,
  User,
  LogOut,
  Moon,
  Sun,
  ShieldAlert
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

export function Sidebar() {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const handleLogout = () => {
    logout();
    setLocation('/login');
  };

  const navGroups = [
    {
      title: 'Overview',
      items: [
        { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      ]
    },
    {
      title: 'Operations',
      items: [
        { href: '/disasters', label: 'Disasters', icon: AlertTriangle },
        { href: '/requests', label: 'Requests', icon: ClipboardList },
      ]
    },
    {
      title: 'Resources',
      items: [
        { href: '/resources', label: 'Resources', icon: PackageSearch },
        { href: '/inventory', label: 'Inventory', icon: Warehouse },
        { href: '/relief-centers', label: 'Relief Centers', icon: MapPin },
      ]
    },
    {
      title: 'People & Entities',
      items: [
        { href: '/ngos', label: 'NGOs', icon: Building2 },
        { href: '/volunteers', label: 'Volunteers', icon: Users },
        { href: '/donations', label: 'Donations', icon: HeartHandshake },
        { href: '/missing-persons', label: 'Missing Persons', icon: UserX },
      ]
    },
    {
      title: 'Analytics & Reports',
      items: [
        { href: '/analytics', label: 'Analytics', icon: LineChart },
        { href: '/reports', label: 'Reports', icon: FileBarChart },
      ]
    },
    {
      title: 'Communication',
      items: [
        { href: '/chatbot', label: 'AI Assistant', icon: Bot },
        { href: '/notifications', label: 'Notifications', icon: Bell },
      ]
    }
  ];

  return (
    <div className="flex flex-col h-full w-64 bg-sidebar border-r border-sidebar-border text-sidebar-foreground">
      <div className="p-4 flex items-center gap-2 font-bold text-xl tracking-tight text-primary">
        <ShieldAlert className="w-6 h-6" />
        <span>ReliefPulse</span>
      </div>

      <ScrollArea className="flex-1 py-4">
        <div className="px-3 space-y-6">
          {navGroups.map((group, i) => (
            <div key={i} className="space-y-1">
              <h4 className="px-2 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/50 mb-2">
                {group.title}
              </h4>
              <nav className="space-y-1">
                {group.items.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <button
                      className={cn(
                        "w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        location === item.href || location.startsWith(item.href + '/')
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  </Link>
                ))}
              </nav>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-sidebar-border space-y-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 border border-sidebar-border">
            <AvatarImage src={user?.avatar || undefined} />
            <AvatarFallback>{user?.name?.charAt(0) || 'U'}</AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-sidebar-foreground/50 truncate capitalize">{user?.role.replace('_', ' ')}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/profile" className="flex-1">
            <Button variant="outline" size="sm" className="w-full justify-start text-xs h-8">
              <User className="h-3.5 w-3.5 mr-2" />
              Profile
            </Button>
          </Link>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
