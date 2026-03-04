import { useState, useEffect } from 'react';
import { Users, UserCheck, UserX, KeyRound } from 'lucide-react';

interface AdminData {
    _id: string;
    adminId: string;
    name: string;
    email: string;
    permissions: string[];
    isActive: boolean;
    passwordChanged: boolean;
    lastActive: string | null;
    createdAt: string;
}

export default function DashboardOverview() {
    const [admins, setAdmins] = useState<AdminData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAdmins();
    }, []);

    const fetchAdmins = async () => {
        try {
            const res = await fetch('/api/super-admin/admins', { credentials: 'include' });
            if (res.ok) {
                const data = await res.json();
                setAdmins(data.admins);
            }
        } catch (err) {
            console.error('Failed to fetch admins:', err);
        } finally {
            setLoading(false);
        }
    };

    const totalAdmins = admins.length;
    const activeAdmins = admins.filter(a => a.isActive).length;
    const inactiveAdmins = admins.filter(a => !a.isActive).length;
    const pendingPassword = admins.filter(a => !a.passwordChanged).length;

    const stats = [
        { label: 'Total Admins', value: totalAdmins, desc: 'All assigned admins', icon: Users, color: '#3b82f6' },
        { label: 'Active', value: activeAdmins, desc: 'Currently active', icon: UserCheck, color: '#22c55e' },
        { label: 'Inactive', value: inactiveAdmins, desc: 'Deactivated accounts', icon: UserX, color: '#ef4444' },
        { label: 'Pending Password', value: pendingPassword, desc: 'Haven\'t changed password', icon: KeyRound, color: '#f59e0b' },
    ];

    if (loading) {
        return (
            <div className="sa-empty">
                <div className="sa-spinner" style={{ margin: '0 auto', borderTopColor: 'var(--sa-accent)' }} />
                <p style={{ marginTop: 16 }}>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div>
            <div className="sa-stats-grid">
                {stats.map((stat, i) => (
                    <div key={i} className="sa-stat-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div className="sa-stat-label">{stat.label}</div>
                            <stat.icon size={20} color={stat.color} />
                        </div>
                        <div className="sa-stat-value">{stat.value}</div>
                        <div className="sa-stat-desc">{stat.desc}</div>
                    </div>
                ))}
            </div>

            {/* Recent Admins */}
            <div className="sa-card">
                <h3>Recently Added Admins</h3>
                {admins.length === 0 ? (
                    <div className="sa-empty">
                        <Users size={48} />
                        <p>No admins assigned yet. Go to Manage Admins to add one.</p>
                    </div>
                ) : (
                    <div className="sa-table-wrapper">
                        <table className="sa-table">
                            <thead>
                                <tr>
                                    <th>Admin ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Status</th>
                                    <th>Created</th>
                                </tr>
                            </thead>
                            <tbody>
                                {admins.slice(0, 5).map(admin => (
                                    <tr key={admin._id}>
                                        <td style={{ color: 'var(--sa-text-primary)', fontWeight: 600 }}>{admin.adminId}</td>
                                        <td style={{ color: 'var(--sa-text-primary)' }}>{admin.name}</td>
                                        <td>{admin.email}</td>
                                        <td>
                                            <span className={`sa-badge ${admin.isActive ? 'sa-badge-active' : 'sa-badge-inactive'}`}>
                                                {admin.isActive ? '● Active' : '● Inactive'}
                                            </span>
                                        </td>
                                        <td>{new Date(admin.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
