import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';

interface SuperAdminData {
    adminId: string;
    name: string;
}

interface AuthContextType {
    superAdmin: SuperAdminData | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (adminId: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
}

const SuperAdminAuthContext = createContext<AuthContextType | null>(null);

export function SuperAdminAuthProvider({ children }: { children: ReactNode }) {
    const [superAdmin, setSuperAdmin] = useState<SuperAdminData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const checkAuth = useCallback(async () => {
        try {
            const res = await fetch('/api/super-admin/me', { credentials: 'include' });
            if (res.ok) {
                const data = await res.json();
                setSuperAdmin(data.superAdmin);
            } else {
                setSuperAdmin(null);
            }
        } catch {
            setSuperAdmin(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    const login = async (adminId: string, password: string) => {
        try {
            const res = await fetch('/api/super-admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ adminId, password }),
            });

            const data = await res.json();

            if (res.ok) {
                setSuperAdmin(data.superAdmin);
                return { success: true };
            } else {
                return { success: false, error: data.error || 'Login failed' };
            }
        } catch {
            return { success: false, error: 'Network error. Please try again.' };
        }
    };

    const logout = async () => {
        try {
            await fetch('/api/super-admin/logout', {
                method: 'POST',
                credentials: 'include',
            });
        } finally {
            setSuperAdmin(null);
        }
    };

    return (
        <SuperAdminAuthContext.Provider
            value={{
                superAdmin,
                isLoading,
                isAuthenticated: !!superAdmin,
                login,
                logout,
                checkAuth,
            }}
        >
            {children}
        </SuperAdminAuthContext.Provider>
    );
}

export function useSuperAdminAuth() {
    const context = useContext(SuperAdminAuthContext);
    if (!context) {
        throw new Error('useSuperAdminAuth must be used within SuperAdminAuthProvider');
    }
    return context;
}
