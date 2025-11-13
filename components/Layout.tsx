import React, { useState, useMemo, useEffect } from 'react';
import { NavLink, Link, Outlet } from 'react-router-dom';
import { Home, Users, Calendar, DollarSign, Settings, Menu, X, User as UserIcon, LogOut, Search, Stethoscope, LoaderCircle, AlertTriangle, Building, MessageSquare } from 'lucide-react';
import { useAuth, useData } from '../contexts';
import { getInitials } from '../utils';


// For Super Admin
const superAdminNavItems = [
  { icon: Building, label: 'Klinikalar', path: '/superadmin/dashboard' },
  { icon: DollarSign, label: 'Moliya', path: '/superadmin/finance' },
];

const Sidebar: React.FC<{ isOpen: boolean; setIsOpen: (isOpen: boolean) => void; isMobile: boolean, navItems: any[] }> = ({ isOpen, setIsOpen, isMobile, navItems }) => {
  return (
    <>
      <aside className={`fixed top-0 left-0 h-full bg-sidebar text-white z-40 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 w-64`}>
        <div className="flex items-center justify-between p-4 h-16 border-b border-gray-700">
          <Link to={navItems.length > 0 ? navItems[0].path : '/'} className="flex items-center text-xl font-bold">
            <span>DentaCRM</span>
          </Link>
          {isMobile && (
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">
              <X size={24} />
            </button>
          )}
        </div>
        <nav className="mt-4">
          <ul>
            {navItems.map(item => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={() => isMobile && setIsOpen(false)}
                  end={item.path.endsWith('dashboard')}
                  className={({ isActive }) => 
                    `flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors duration-200 ${isActive ? 'bg-primary text-white' : ''}`
                  }
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      {isMobile && isOpen && <div className="fixed inset-0 bg-black/50 z-30" onClick={() => setIsOpen(false)}></div>}
    </>
  );
};

const Header: React.FC<{ onMenuClick: () => void, searchEnabled?: boolean }> = ({ onMenuClick, searchEnabled = true }) => {
  const { user, logout } = useAuth();
  const [isProfileOpen, setProfileOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6 z-20">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="md:hidden text-gray-600">
          <Menu size={24} />
        </button>
        {searchEnabled && (
            <div className="relative w-full max-w-md hidden sm:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input type="text" placeholder="Bemor qidirish... (Ctrl+K)" className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-primary focus:border-primary"/>
            </div>
        )}
      </div>
      <div className="flex items-center gap-4">
        <div className="relative">
          <button onClick={() => setProfileOpen(!isProfileOpen)} className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                {getInitials(user?.fullName)}
            </div>
            <span className="hidden md:inline font-medium text-gray-700">{user?.fullName}</span>
          </button>
          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 animate-scale-in origin-top-right">
              <Link to="/settings" onClick={()=>setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                <UserIcon size={16} /> Profil
              </Link>
              <button onClick={logout} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                <LogOut size={16} /> Chiqish
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

const AppLoader: React.FC = () => (
    <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
            <LoaderCircle className="animate-spin text-primary" size={48} />
            <p className="text-lg text-gray-600">Ma'lumotlar yuklanmoqda...</p>
        </div>
    </div>
);

const AppError: React.FC<{ message: string }> = ({ message }) => (
    <div className="flex-1 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4 text-center bg-red-50 p-8 rounded-xl border border-red-200">
            <AlertTriangle className="text-danger" size={48} />
            <h2 className="text-xl font-bold text-red-800">Xatolik yuz berdi</h2>
            <p className="text-red-700">{message}</p>
            <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Qayta yuklash</button>
        </div>
    </div>
);

export const MainLayout: React.FC = () => {
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const { isLoading, error } = useData();
    const { user } = useAuth();

    const navItems = useMemo(() => {
        const baseNav = [
            { icon: Home, label: 'Dashboard', path: '/dashboard' },
            { icon: Users, label: 'Bemorlar', path: '/patients' },
            { icon: Calendar, label: 'Taqvim', path: '/calendar' },
        ];

        switch(user?.role) {
            case 'admin':
                return [
                    ...baseNav,
                    { icon: DollarSign, label: 'Moliya', path: '/finance' },
                    { icon: MessageSquare, label: 'Xabarlar', path: '/messages' },
                    { icon: Stethoscope, label: 'Shifokorlar', path: '/doctors' },
                    { icon: Settings, label: 'Sozlamalar', path: '/settings' },
                ];
            case 'doctor':
                return baseNav;
            default:
                return baseNav;
        }
    }, [user?.role]);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} isMobile={isMobile} navItems={navItems} />
      <div className="flex-1 flex flex-col md:ml-64">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in flex flex-col">
            {isLoading ? <AppLoader /> : error ? <AppError message={error}/> : <Outlet />}
        </main>
      </div>
    </div>
  );
};

export const SuperAdminLayout: React.FC = () => {
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const { isLoading, error } = useData();

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} isMobile={isMobile} navItems={superAdminNavItems} />
      <div className="flex-1 flex flex-col md:ml-64">
        <Header onMenuClick={() => setSidebarOpen(true)} searchEnabled={false} />
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in flex flex-col">
            {isLoading ? <AppLoader /> : error ? <AppError message={error}/> : <Outlet />}
        </main>
      </div>
    </div>
  );
};