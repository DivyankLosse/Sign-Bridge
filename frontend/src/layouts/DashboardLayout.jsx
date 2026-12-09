import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const mobileItems = [
    { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { to: '/learn', icon: 'school', label: 'Learn' },
    { to: '/translator', icon: 'translate', label: 'Translate', primary: true },
    { to: '/history', icon: 'history', label: 'History' },
    { to: '/settings', icon: 'settings', label: 'Settings' },
];

const DashboardLayout = () => {
    return (
        <div className="paper flex min-h-screen">
            <Sidebar />
            <main className="relative flex min-h-screen flex-1 flex-col pb-24 md:ml-72 md:pb-0">
                <Outlet />

                <nav
                    aria-label="Mobile navigation"
                    className="fixed inset-x-0 bottom-0 z-50 flex min-h-16 items-center justify-around border-t border-outline bg-background/95 px-2 py-2 backdrop-blur md:hidden"
                >
                    {mobileItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) =>
                                item.primary
                                    ? 'mx-1 -mt-7 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-background shadow-lift focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary'
                                    : `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-medium transition focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary ${
                                        isActive ? 'text-primary' : 'text-muted'
                                    }`
                            }
                        >
                            <span aria-hidden="true" className="material-symbols-outlined text-xl">{item.primary ? 'add' : item.icon}</span>
                            {item.primary ? <span className="sr-only">{item.label}</span> : <span>{item.label}</span>}
                        </NavLink>
                    ))}
                </nav>
            </main>
        </div>
    );
};

export default DashboardLayout;
