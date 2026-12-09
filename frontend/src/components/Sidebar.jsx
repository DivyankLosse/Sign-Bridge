import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './ui/Button';
import { BrandLogo } from './ui/PageChrome';

const navItems = [
    { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { to: '/learn', icon: 'school', label: 'Learn' },
    { to: '/translator', icon: 'translate', label: 'Translator' },
    { to: '/text-to-sign', icon: 'gesture', label: 'Text-to-Sign' },
    { to: '/history', icon: 'history', label: 'History' },
    { to: '/settings', icon: 'settings', label: 'Settings' },
];

const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary ${
        isActive ? 'bg-surface-container-high font-semibold text-ink' : 'text-muted hover:bg-surface-container hover:text-ink'
    }`;

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col gap-6 border-r border-outline bg-surface-container-low p-6 md:flex">
            <div className="px-2">
                <BrandLogo />
            </div>

            <Button to="/translator" className="w-full">
                <span aria-hidden="true" className="material-symbols-outlined text-xl">add</span>
                Start live translation
            </Button>

            <nav aria-label="App navigation" className="grow space-y-1">
                {navItems.map((item) => (
                    <NavLink key={item.to} to={item.to} className={linkClass}>
                        <span aria-hidden="true" className="material-symbols-outlined text-xl">{item.icon}</span>
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="space-y-3 border-t border-outline pt-4">
                <NavLink to="/support" className={linkClass}>
                    <span aria-hidden="true" className="material-symbols-outlined text-xl">help</span>
                    Support
                </NavLink>
                <div className="flex items-center justify-between gap-3 rounded-lg border border-outline bg-surface p-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-container-high text-sm font-semibold text-ink">
                            {user?.full_name?.charAt(0) || 'U'}
                        </span>
                        <p className="min-w-0 truncate text-sm font-medium text-ink">{user?.full_name || 'User'}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        aria-label="Log out"
                        title="Log out"
                        className="shrink-0 rounded-md p-1.5 text-muted transition-colors hover:text-danger focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <span aria-hidden="true" className="material-symbols-outlined text-lg">logout</span>
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
