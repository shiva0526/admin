import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Contact, BarChart, Settings, X } from 'lucide-react';

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
    const location = useLocation();

    const navItems = [
        { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { label: 'Users', path: '/users', icon: Users },
        { label: 'Contacts', path: '/contacts', icon: Contact },
        { label: 'Analytics', path: '/analytics', icon: BarChart },
        { label: 'Settings', path: '/settings', icon: Settings },
    ];

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    style={{
                        position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,9,0.5)', zIndex: 40
                    }}
                />
            )}

            {/* Sidebar Content */}
            <aside
                style={{
                    backgroundColor: 'var(--bg-secondary)',
                    borderRight: '1px solid var(--border-color)',
                    padding: '24px',
                    width: '280px',
                    height: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 200ms ease',
                    zIndex: 50,
                }}
                className={`sidebar ${isOpen ? 'open' : ''}`}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                    <h1 style={{ color: 'var(--text-heading)', fontSize: '1.25rem', fontWeight: 600, letterSpacing: '0.05em' }}>
                        AKASH BHUMI
                    </h1>
                    <button className="mobile-close transition-all hover-lift" onClick={() => setIsOpen(false)}>
                        <X size={24} color="var(--text-body)" />
                    </button>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {navItems.map((item) => {
                        const isActive = location.pathname.startsWith(item.path);
                        const activeColor = 'var(--accent-primary)';
                        const idleColor = 'var(--text-body)';
                        const color = isActive ? activeColor : idleColor;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsOpen(false)}
                                className={`nav-item ${isActive ? 'active' : ''}`}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '16px',
                                    padding: '12px',
                                    textDecoration: 'none',
                                    color: color,
                                    borderRadius: '12px',
                                    transition: 'all 200ms ease',
                                }}
                            >
                                <div
                                    className="icon-container"
                                    style={{
                                        backgroundColor: 'var(--bg-primary)',
                                        border: `1px solid ${isActive ? activeColor : 'var(--border-color)'}`,
                                        borderRadius: '50%',
                                        width: '40px',
                                        height: '40px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transition: 'all 200ms ease',
                                        boxShadow: isActive ? '0 0 10px rgba(86, 143, 124, 0.2)' : 'none',
                                    }}
                                >
                                    <item.icon size={20} color={color} />
                                </div>
                                <span className="transition-all" style={{ fontWeight: isActive ? 500 : 300 }}>
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}
