import { Menu, Bell, User } from 'lucide-react';

interface HeaderProps {
    title: string;
    onMenuClick: () => void;
}

export default function Header({ title, onMenuClick }: HeaderProps) {
    return (
        <header
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 24px',
                backgroundColor: 'var(--bg-glass)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderBottom: '1px solid var(--border-color)',
                position: 'sticky',
                top: 0,
                zIndex: 30,
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <button className="menu-toggle transition-all hover-lift" onClick={onMenuClick}>
                    <Menu size={24} color="var(--text-heading)" />
                </button>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 500, margin: 0 }}>{title}</h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <button
                    className="transition-all hover-lift"
                    style={{ color: 'var(--text-body)' }}
                    onMouseOver={(e) => e.currentTarget.style.color = 'var(--text-heading)'}
                    onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-body)'}
                >
                    <Bell size={20} />
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div
                        style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--bg-secondary)',
                            border: '1px solid var(--border-color)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden'
                        }}
                    >
                        <User size={20} color="var(--text-body)" />
                    </div>

                    <button
                        style={{
                            padding: '8px 16px',
                            backgroundColor: 'transparent',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-heading)',
                            borderRadius: '9999px',
                            fontSize: '0.875rem',
                            fontWeight: 500,
                        }}
                        onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
                        onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                        className="transition-all hover-lift"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
}
