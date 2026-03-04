import { useState, type FormEvent } from 'react';
import '../styles/super-admin.css';

export default function Login() {
    const [adminId, setAdminId] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adminId, password }),
            });

            const data = await response.json();

            if (response.ok) {
                // Determine redirect path based on returned role or provided redirect URL
                if (data.redirectUrl) {
                    // Force a full window location replace so auth contexts can re-mount and grab the new cookie 
                    // if they depend on initial load state, or navigate normally if they listen properly.
                    // A full reload is often safest to initialize new auth contexts, but we'll try history navigation first.
                    window.location.href = data.redirectUrl;
                } else {
                    window.location.href = data.user.role === 'superadmin' ? '/super-admin/dashboard' : '/dashboard';
                }
            } else {
                setError(data.error || 'Login failed');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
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
                    <h1>Akash Bhumi Access</h1>
                    <p>Enter your credentials to continue</p>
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
                        <label htmlFor="admin-id">Admin ID</label>
                        <input
                            id="admin-id"
                            type="text"
                            className="sa-input"
                            placeholder="Enter your Admin ID"
                            value={adminId}
                            onChange={(e) => {
                                // Allow both numeric (super admins) and alphanumeric (regular admins like cnit18)
                                setAdminId(e.target.value.trim());
                            }}
                            required
                            autoComplete="username"
                        />
                    </div>

                    <div className="sa-form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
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
                    🔒 Secure system access — authorized personnel only
                </div>
            </div>
        </div>
    );
}
