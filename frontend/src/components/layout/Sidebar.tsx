import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutGrid,
    Users,
    Briefcase,
    Building2,
    FileBox,
    TrendingUp,
    LogOut,
    X
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
    const { user, logout } = useAuth();

    // ... items and menu definition remains same ...
    const items = {
        dashboard: { name: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
        profile: { name: 'Profil Saya', path: '/profile', icon: Users },
        employees: { name: 'Manajemen Pegawai', path: '/employees', icon: Users },
        jabatans: { name: 'Nomenklatur Jabatan', path: '/jabatans', icon: Briefcase },
        units: { name: 'Unit Kerja', path: '/units', icon: Building2 },
        promotions: { name: 'Notifikasi Kenaikan', path: '/promotions', icon: TrendingUp },
        myPromotions: { name: 'Kenaikan Gaji', path: '/my-promotions', icon: TrendingUp },
        reports: { name: 'Laporan', path: '/reports', icon: FileBox },
    };

    const adminMenu = [
        items.dashboard,
        items.profile,
        items.employees,
        items.jabatans,
        items.units,
        items.promotions,
        items.reports,
    ];

    const pimpinanMenu = [
        items.dashboard,
        items.profile,
        items.employees,
        items.myPromotions,
        items.reports,
    ];

    const pegawaiMenu = [
        items.dashboard,
        items.profile,
        items.myPromotions,
    ];

    const menu = user?.role === 'admin' ? adminMenu :
        user?.role === 'pimpinan' ? pimpinanMenu :
            pegawaiMenu;

    return (
        <>
            {/* Backdrop for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
                    onClick={onClose}
                />
            )}

            <aside className={`
                fixed lg:sticky top-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col h-screen font-sans flex-shrink-0 transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="p-7 pb-6 border-b border-slate-50 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-black text-blue-600 tracking-tight leading-none">simKGB APP</h1>
                        <p className="text-[11px] text-slate-400 mt-2 uppercase tracking-[0.2em] font-bold">
                            {user?.role === 'pimpinan' ? 'PIMPINAN' : user?.role === 'pegawai' ? 'PEGAWAI' : 'ADMIN'} PANEL
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-slate-600 lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto custom-scrollbar">
                    {menu.map((item) => (
                        <NavLink
                            key={item.name + item.path}
                            to={item.path}
                            onClick={() => {
                                if (window.innerWidth < 1024) onClose();
                            }}
                            end={item.path === '/dashboard'}
                            className={({ isActive }) => `
                                flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 group
                                ${isActive
                                    ? 'bg-blue-50 text-blue-600 font-bold shadow-sm ring-1 ring-blue-100'
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-medium'}
                            `}
                        >
                            {({ isActive }) => (
                                <>
                                    <item.icon
                                        size={20}
                                        className={`flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`}
                                        strokeWidth={isActive ? 2.5 : 2}
                                    />
                                    <span className="text-[14px] whitespace-nowrap">{item.name}</span>
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-slate-100">
                    <button
                        onClick={logout}
                        className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700 transition-all duration-200"
                    >
                        <LogOut size={20} />
                        <span className="font-semibold text-sm">Keluar</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
