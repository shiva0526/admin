import { useState, useEffect, type FormEvent } from 'react';
import { Search, UserPlus, Edit, ToggleLeft, ToggleRight, AlertTriangle } from 'lucide-react';
import { useToast } from '../../components/Toast';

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

export default function ManageAdmins() {
    const [admins, setAdmins] = useState<AdminData[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const { showToast } = useToast();

    // Form state
    const [formName, setFormName] = useState('');
    const [formEmail, setFormEmail] = useState('');
    const [formAdminId, setFormAdminId] = useState('');
    const [formPermissions, setFormPermissions] = useState<string[]>(['read']);

    // Edit modal
    const [editingAdmin, setEditingAdmin] = useState<AdminData | null>(null);
    const [editPermissions, setEditPermissions] = useState<string[]>([]);

    useEffect(() => {
        fetchAdmins();
        generateAdminId();
    }, []);

    const fetchAdmins = async () => {
        try {
            const res = await fetch(`/api/super-admin/admins?search=${search}`, { credentials: 'include' });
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

    const generateAdminId = () => {
        const year = new Date().getFullYear();
        const num = String(Math.floor(Math.random() * 900) + 100).padStart(3, '0');
        setFormAdminId(`ADM-${year}-${num}`);
    };

    useEffect(() => {
        const timer = setTimeout(() => fetchAdmins(), 300);
        return () => clearTimeout(timer);
    }, [search]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const res = await fetch('/api/super-admin/admins', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    name: formName,
                    email: formEmail,
                    adminId: formAdminId,
                    permissions: formPermissions,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                if (data.emailSent) {
                    showToast('success', `Admin assigned and email sent to ${formEmail}`);
                } else {
                    showToast('warning', 'Admin created but email failed to send');
                }
                setFormName('');
                setFormEmail('');
                setFormPermissions(['read']);
                generateAdminId();
                fetchAdmins();
            } else {
                showToast('error', data.error || 'Failed to create admin');
            }
        } catch {
            showToast('error', 'Network error. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const togglePermission = (perm: string, isEdit = false) => {
        if (isEdit) {
            setEditPermissions(prev =>
                prev.includes(perm) ? prev.filter(p => p !== perm) : [...prev, perm]
            );
        } else {
            setFormPermissions(prev =>
                prev.includes(perm) ? prev.filter(p => p !== perm) : [...prev, perm]
            );
        }
    };

    const toggleAdminStatus = async (admin: AdminData) => {
        try {
            const res = await fetch(`/api/super-admin/admins/${admin._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ isActive: !admin.isActive }),
            });

            if (res.ok) {
                showToast('success', `Admin ${!admin.isActive ? 'activated' : 'deactivated'} successfully`);
                fetchAdmins();
            } else {
                showToast('error', 'Failed to update admin status');
            }
        } catch {
            showToast('error', 'Network error');
        }
    };

    const saveEditPermissions = async () => {
        if (!editingAdmin) return;

        try {
            const res = await fetch(`/api/super-admin/admins/${editingAdmin._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ permissions: editPermissions }),
            });

            if (res.ok) {
                showToast('success', 'Permissions updated successfully');
                setEditingAdmin(null);
                fetchAdmins();
            } else {
                showToast('error', 'Failed to update permissions');
            }
        } catch {
            showToast('error', 'Network error');
        }
    };

    return (
        <div>
            {/* Part 1 — Add New Admin Form */}
            <div className="sa-card">
                <h3>
                    <UserPlus size={20} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                    Add New Admin
                </h3>

                <form onSubmit={handleSubmit}>
                    <div className="sa-form-row">
                        <div>
                            <label className="sa-dark-label">Full Name</label>
                            <input
                                type="text"
                                className="sa-dark-input"
                                placeholder="Enter full name"
                                value={formName}
                                onChange={e => setFormName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="sa-dark-label">Email Address</label>
                            <input
                                type="email"
                                className="sa-dark-input"
                                placeholder="Enter email address"
                                value={formEmail}
                                onChange={e => setFormEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="sa-dark-label">Admin ID</label>
                            <input
                                type="text"
                                className="sa-dark-input"
                                placeholder="ADM-2024-001"
                                value={formAdminId}
                                onChange={e => setFormAdminId(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: 20 }}>
                        <label className="sa-dark-label">Permissions</label>
                        <div className="sa-checkbox-group">
                            {['read', 'write', 'delete'].map(perm => (
                                <label key={perm} className="sa-checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={formPermissions.includes(perm)}
                                        onChange={() => togglePermission(perm)}
                                    />
                                    {perm.charAt(0).toUpperCase() + perm.slice(1)}
                                </label>
                            ))}
                        </div>
                    </div>

                    <button type="submit" className="sa-btn-submit" disabled={submitting}>
                        {submitting ? (
                            <>
                                <div className="sa-spinner" />
                                Assigning...
                            </>
                        ) : (
                            <>
                                <UserPlus size={16} />
                                Assign Admin
                            </>
                        )}
                    </button>
                </form>
            </div>

            {/* Part 2 — Active Admins Table */}
            <div className="sa-card">
                <h3>Active Admins</h3>

                <div className="sa-search-bar">
                    <div className="sa-search-wrapper">
                        <Search size={16} />
                        <input
                            type="text"
                            className="sa-search-input"
                            placeholder="Search by name or Admin ID..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="sa-empty">
                        <div className="sa-spinner" style={{ margin: '0 auto', borderTopColor: 'var(--sa-accent)' }} />
                        <p style={{ marginTop: 16 }}>Loading admins...</p>
                    </div>
                ) : admins.length === 0 ? (
                    <div className="sa-empty">
                        <p>No admins found{search ? ` matching "${search}"` : ''}.</p>
                    </div>
                ) : (
                    <div className="sa-table-wrapper">
                        <table className="sa-table">
                            <thead>
                                <tr>
                                    <th>Admin ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Permissions</th>
                                    <th>Status</th>
                                    <th>Last Active</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {admins.map(admin => (
                                    <tr key={admin._id}>
                                        <td style={{ color: 'var(--sa-text-primary)', fontWeight: 600 }}>
                                            {admin.adminId}
                                        </td>
                                        <td style={{ color: 'var(--sa-text-primary)' }}>
                                            {admin.name}
                                            {!admin.passwordChanged && (
                                                <span className="sa-badge sa-badge-warning" style={{ marginLeft: 8, fontSize: '0.625rem' }}>
                                                    <AlertTriangle size={10} />
                                                    Password not changed
                                                </span>
                                            )}
                                        </td>
                                        <td>{admin.email}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                                {admin.permissions.map(p => (
                                                    <span key={p} className="sa-badge sa-badge-perm">{p}</span>
                                                ))}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`sa-badge ${admin.isActive ? 'sa-badge-active' : 'sa-badge-inactive'}`}>
                                                {admin.isActive ? '● Active' : '● Inactive'}
                                            </span>
                                        </td>
                                        <td>
                                            {admin.lastActive
                                                ? new Date(admin.lastActive).toLocaleDateString()
                                                : '—'}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 8 }}>
                                                <button
                                                    className="sa-btn-icon"
                                                    onClick={() => {
                                                        setEditingAdmin(admin);
                                                        setEditPermissions([...admin.permissions]);
                                                    }}
                                                    title="Edit permissions"
                                                >
                                                    <Edit size={14} />
                                                    Edit
                                                </button>
                                                <button
                                                    className={admin.isActive ? 'sa-btn-danger' : 'sa-btn-icon'}
                                                    onClick={() => toggleAdminStatus(admin)}
                                                    title={admin.isActive ? 'Deactivate' : 'Activate'}
                                                >
                                                    {admin.isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                                                    {admin.isActive ? 'Deactivate' : 'Activate'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Edit Permissions Modal */}
            {editingAdmin && (
                <div className="sa-modal-overlay" onClick={() => setEditingAdmin(null)}>
                    <div className="sa-modal" onClick={e => e.stopPropagation()}>
                        <h3>Edit Permissions — {editingAdmin.name}</h3>
                        <p>Admin ID: {editingAdmin.adminId}</p>

                        <div style={{ marginBottom: 24 }}>
                            <div className="sa-checkbox-group" style={{ flexDirection: 'column', gap: 12 }}>
                                {['read', 'write', 'delete'].map(perm => (
                                    <label key={perm} className="sa-checkbox-label" style={{ fontSize: '0.9375rem' }}>
                                        <input
                                            type="checkbox"
                                            checked={editPermissions.includes(perm)}
                                            onChange={() => togglePermission(perm, true)}
                                        />
                                        {perm.charAt(0).toUpperCase() + perm.slice(1)} Permission
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="sa-modal-actions">
                            <button className="sa-btn-cancel" onClick={() => setEditingAdmin(null)}>
                                Cancel
                            </button>
                            <button className="sa-btn-confirm" onClick={saveEditPermissions}>
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
