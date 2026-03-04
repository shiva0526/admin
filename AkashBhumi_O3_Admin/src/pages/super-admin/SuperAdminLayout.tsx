import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useSuperAdminAuth } from '../../contexts/SuperAdminAuthContext';
import { LayoutDashboard, Users, FileText, Shield, LogOut, Menu, X } from 'lucide-react';
import '../../styles/super-admin.css';

const navItems = [
    { label: 'Dashboard Overview', path: '/super-admin/dashboard', icon: LayoutDashboard },
    { label: 'Manage Admins', path: '/super-admin/manage-admins', icon: Users },
    { label: 'Activity Logs', path: '/super-admin/activity-logs', icon: FileText },
    { label: 'Permissions', path: '/super-admin/permissions', icon: Shield },
];

export default function SuperAdminLayout() {
    const { superAdmin, logout } = useSuperAdminAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/super-admin');
    };

    return (
        <div className="sa-layout">
            {/* Mobile overlay */}
            <div
                className={`sa-sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
                onClick={() => setSidebarOpen(false)}
            />

            {/* Sidebar */}
            <aside className={`sa-sidebar ${sidebarOpen ? 'open' : ''}`}>
                <button className="sa-sidebar-close" onClick={() => setSidebarOpen(false)}>
                    <X size={20} />
                </button>

                <div className="sa-sidebar-brand">
                    <h2>Akash Bhumi</h2>
                    <p>Super Admin Console</p>
                </div>

                <nav className="sa-sidebar-nav">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`sa-nav-link ${isActive ? 'active' : ''}`}
                                onClick={() => setSidebarOpen(false)}
                            >
                                <item.icon size={20} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* Main Area */}
            <div className="sa-main-area">
                {/* Top Navbar */}
                <header className="sa-topbar">
                    <div className="sa-topbar-left">
                        <button className="sa-topbar-menu" onClick={() => setSidebarOpen(true)}>
                            <Menu size={22} />
                        </button>
                        <h1>
                            {navItems.find(n => location.pathname === n.path)?.label || 'Dashboard'}
                        </h1>
                    </div>

                    <div className="sa-topbar-right">
                        <div className="sa-topbar-user">
                            <div className="sa-topbar-user-avatar">
                                {superAdmin?.name?.charAt(0) || 'S'}
                            </div>
                            <div className="sa-topbar-user-info">
                                <span>{superAdmin?.name || 'Super Admin'}</span>
                                <span>ID: {superAdmin?.adminId || '—'}</span>
                            </div>
                        </div>

                        <button className="sa-btn-logout" onClick={handleLogout}>
                            <LogOut size={16} style={{ marginRight: 4 }} />
                            Logout
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <div className="sa-content">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}
