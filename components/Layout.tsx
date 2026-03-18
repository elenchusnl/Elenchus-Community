import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { 
  Users, 
  Headphones, 
  Calendar, 
  Settings, 
  LogOut,
  Menu,
  X,
  Search,
  LayoutDashboard,
  Radio,
  MessageSquare,
  Zap
} from 'lucide-react';
import { Logo } from './Logo';
import { db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useAuth } from './FirebaseProvider';

interface LayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', user.id)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const unread = snapshot.docs.some(doc => {
        const data = doc.data();
        return data.unreadCount && data.unreadCount[user.id] > 0;
      });
      setHasUnreadMessages(unread);
    });

    return () => unsubscribe();
  }, [user]);

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Users, label: 'Community', path: '/community' },
    { icon: Headphones, label: 'Luisterboeken', path: '/audiobooks' },
    { icon: Calendar, label: 'Kalender', path: '/calendar' },
    { icon: Radio, label: 'Livestream', path: '/livestream' },
    { icon: MessageSquare, label: 'Berichten', path: '/messages', badge: hasUnreadMessages },
    { icon: Zap, label: 'Membership', path: '/membership' },
  ];

  const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const getMembershipLabel = (level: string) => {
    switch (level) {
      case 'basis': return 'Basis Lid';
      case 'premium': return 'Premium Lid';
      case 'diamond': return 'Diamond Lid';
      default: return 'Geen Membership';
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans text-slate-800">
      
      {/* Mobile Header */}
      <div className="md:hidden bg-white p-3 flex items-center space-x-3 shadow-sm z-20 sticky top-0">
        <Link to="/settings" className="shrink-0">
          <img 
            src={user.avatar} 
            alt="Profile" 
            className="w-9 h-9 rounded-full object-cover ring-2 ring-gray-50" 
          />
        </Link>
        
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text" 
            placeholder="Zoeken..." 
            className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-100 rounded-full text-sm focus:outline-none focus:ring-1 focus:ring-elenchus-green/30"
          />
        </div>

        <Link to="/messages" className="text-gray-600 p-1 relative">
          <MessageSquare size={24} />
          {hasUnreadMessages && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-elenchus-green rounded-full border-2 border-white"></span>
          )}
        </Link>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-100 transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo Area */}
          <div className="h-16 flex items-center px-6 border-b border-gray-50">
            <Logo />
          </div>

          {/* User Profile Snippet */}
          <div className="p-6 pb-2">
            <div className="flex items-center space-x-3 mb-6">
              <img src={user.avatar} alt="User" className="w-10 h-10 rounded-full object-cover ring-2 ring-gray-50" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p>
                <p className="text-xs text-gray-500 truncate">
                  {user.role === 'admin' ? 'Beheerder' : getMembershipLabel(user.membershipLevel)}
                </p>
              </div>
            </div>
            
            {/* Search Bar */}
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Zoeken..." 
                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-100 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-elenchus-green/30"
              />
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center px-4 py-3 rounded-xl transition-all duration-200 group
                  ${isActive 
                    ? 'bg-elenchus-light text-elenchus-green font-medium' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                `}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <div className="relative mr-3">
                  <item.icon size={20} />
                  {item.badge && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-elenchus-green rounded-full border border-white"></span>
                  )}
                </div>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-gray-50 space-y-1">
             <NavLink
                to="/settings"
                className={({ isActive }) => `
                  flex w-full items-center px-4 py-3 rounded-xl transition-colors text-sm
                  ${isActive 
                    ? 'bg-elenchus-light text-elenchus-green font-medium' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                `}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Settings size={20} className="mr-3" />
                Instellingen
              </NavLink>
            <button 
              onClick={onLogout}
              className="flex w-full items-center px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors text-sm"
            >
              <LogOut size={20} className="mr-3" />
              Uitloggen
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-screen relative pb-20 md:pb-0">
        <div className="max-w-5xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Bottom Navigation (Mobile Only) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around items-center h-16 z-40 px-2 pb-safe shadow-[0_-1px_3px_rgba(0,0,0,0.05)]">
        {navItems.filter(item => item.path !== '/messages' && item.path !== '/membership').map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex flex-col items-center justify-center flex-1 py-1 transition-colors
              ${isActive ? 'text-elenchus-green' : 'text-gray-400'}
            `}
          >
            <item.icon size={20} />
            <span className="text-[10px] mt-1 font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};