import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSuperAdminAuth } from '../../contexts/SuperAdminAuthContext';
import '../../styles/super-admin.css';

export default function SuperAdminLogin() {
    const [adminId, setAdminId] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useSuperAdminAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(adminId, password);

        if (result.success) {
            navigate('/super-admin/dashboard');
        } else {
            setError(result.error || 'Invalid ID or password. Try again.');
        }

        setLoading(false);
    };

    return (
        <div className="sa-login-page">
            <div className="sa-login-card">
                <div className="sa-login-logo">
                    <div className="sa-logo-icon">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        </svg>
                    </div>
                    <h1>Super Admin Portal</h1>
                    <p>Akash Bhumi — Administrative Access</p>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && (
                        <div className="sa-error-msg">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="15" y1="9" x2="9" y2="15" />
                                <line x1="9" y1="9" x2="15" y2="15" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <div className="sa-form-group">
                        <label htmlFor="sa-admin-id">Admin ID</label>
                        <input
                            id="sa-admin-id"
                            type="text"
                            className="sa-input"
                            placeholder="Enter your Admin ID"
                            value={adminId}
                            onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '');
                                setAdminId(val);
                            }}
                            required
                            autoComplete="username"
                        />
                    </div>

                    <div className="sa-form-group">
                        <label htmlFor="sa-password">Password</label>
                        <input
                            id="sa-password"
                            type="password"
                            className="sa-input"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                        />
                    </div>

                    <button type="submit" className="sa-btn-primary" disabled={loading}>
                        {loading ? (
                            <>
                                <div className="sa-spinner" />
                                Authenticating...
                            </>
                        ) : (
                            'Login Securely'
                        )}
                    </button>
                </form>

                <div className="sa-login-footer">
                    🔒 Restricted access — authorized personnel only
                </div>
            </div>
        </div>
    );
}
