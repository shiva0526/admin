import { useState, useEffect } from 'react';
import { Shield } from 'lucide-react';
import { useToast } from '../../components/Toast';

interface AdminData {
    _id: string;
    adminId: string;
    name: string;
    email: string;
    permissions: string[];
    isActive: boolean;
}

const ALL_PERMISSIONS = ['read', 'write', 'delete'];

export default function PermissionsManager() {
    const [admins, setAdmins] = useState<AdminData[]>([]);
    const [loading, setLoading] = useState(true);
    const [pendingChanges, setPendingChanges] = useState<Record<string, string[]>>({});
    const [confirmModal, setConfirmModal] = useState<{ adminId: string; name: string } | null>(null);
    const [saving, setSaving] = useState(false);
    const { showToast } = useToast();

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

    const getPermissions = (admin: AdminData) => {
        return pendingChanges[admin._id] || admin.permissions;
    };

    const togglePermission = (admin: AdminData, perm: string) => {
        const current = getPermissions(admin);
        const updated = current.includes(perm)
            ? current.filter(p => p !== perm)
            : [...current, perm];

        setPendingChanges(prev => ({ ...prev, [admin._id]: updated }));
    };

    const hasChanges = (admin: AdminData) => {
        if (!pendingChanges[admin._id]) return false;
        const orig = admin.permissions.sort().join(',');
        const curr = pendingChanges[admin._id].sort().join(',');
        return orig !== curr;
    };

    const handleSave = (admin: AdminData) => {
        setConfirmModal({ adminId: admin._id, name: admin.name });
    };

    const confirmSave = async () => {
        if (!confirmModal) return;
        setSaving(true);

        try {
            const newPerms = pendingChanges[confirmModal.adminId];
            const res = await fetch(`/api/super-admin/admins/${confirmModal.adminId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ permissions: newPerms }),
            });

            if (res.ok) {
                showToast('success', `Permissions updated for ${confirmModal.name}`);
                setPendingChanges(prev => {
                    const copy = { ...prev };
                    delete copy[confirmModal.adminId];
                    return copy;
                });
                fetchAdmins();
            } else {
                showToast('error', 'Failed to update permissions');
            }
        } catch {
            showToast('error', 'Network error');
        } finally {
            setSaving(false);
            setConfirmModal(null);
        }
    };

    if (loading) {
        return (
            <div className="sa-empty">
                <div className="sa-spinner" style={{ margin: '0 auto', borderTopColor: 'var(--sa-accent)' }} />
                <p style={{ marginTop: 16 }}>Loading permissions...</p>
            </div>
        );
    }

    return (
        <div>
            <div className="sa-card">
                <h3>
                    <Shield size={20} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                    Permissions Manager
                </h3>

                {admins.length === 0 ? (
                    <div className="sa-empty">
                        <Shield size={48} />
                        <p>No admins found.</p>
                    </div>
                ) : (
                    <div className="sa-table-wrapper">
                        <table className="sa-table">
                            <thead>
                                <tr>
                                    <th>Admin ID</th>
                                    <th>Name</th>
                                    <th>Status</th>
                                    {ALL_PERMISSIONS.map(p => (
                                        <th key={p} style={{ textAlign: 'center' }}>
                                            {p.charAt(0).toUpperCase() + p.slice(1)}
                                        </th>
                                    ))}
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {admins.map(admin => {
                                    const perms = getPermissions(admin);
                                    const changed = hasChanges(admin);

                                    return (
                                        <tr key={admin._id}>
                                            <td style={{ color: 'var(--sa-text-primary)', fontWeight: 600 }}>
                                                {admin.adminId}
                                            </td>
                                            <td style={{ color: 'var(--sa-text-primary)' }}>{admin.name}</td>
                                            <td>
                                                <span className={`sa-badge ${admin.isActive ? 'sa-badge-active' : 'sa-badge-inactive'}`}>
                                                    {admin.isActive ? '● Active' : '● Inactive'}
                                                </span>
                                            </td>
                                            {ALL_PERMISSIONS.map(perm => (
                                                <td key={perm} style={{ textAlign: 'center' }}>
                                                    <button
                                                        className={`sa-toggle ${perms.includes(perm) ? 'on' : ''}`}
                                                        onClick={() => togglePermission(admin, perm)}
                                                        title={`Toggle ${perm}`}
                                                    />
                                                </td>
                                            ))}
                                            <td style={{ textAlign: 'right' }}>
                                                {changed && (
                                                    <button
                                                        className="sa-btn-submit"
                                                        style={{ padding: '8px 20px', fontSize: '0.8125rem' }}
                                                        onClick={() => handleSave(admin)}
                                                    >
                                                        Save
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Confirmation Modal */}
            {confirmModal && (
                <div className="sa-modal-overlay" onClick={() => setConfirmModal(null)}>
                    <div className="sa-modal" onClick={e => e.stopPropagation()}>
                        <h3>Confirm Permission Changes</h3>
                        <p>
                            Are you sure you want to update permissions for <strong>{confirmModal.name}</strong>?
                            This change will take effect immediately.
                        </p>
                        <div className="sa-modal-actions">
                            <button className="sa-btn-cancel" onClick={() => setConfirmModal(null)}>
                                Cancel
                            </button>
                            <button className="sa-btn-confirm" onClick={confirmSave} disabled={saving}>
                                {saving ? 'Saving...' : 'Confirm Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
