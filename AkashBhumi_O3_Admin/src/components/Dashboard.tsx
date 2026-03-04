import { Users, UserCheck, Clock, Contact } from 'lucide-react';

export default function Dashboard() {
    const stats = [
        { label: 'Total Users', value: '1,482', description: 'Across all groups', icon: Users },
        { label: 'Active Users', value: '891', description: 'Logged in recently', icon: UserCheck },
        { label: 'Pending Onboarding', value: '34', description: 'Awaiting completion', icon: Clock },
        { label: 'New Contacts', value: '89', description: 'Last 30 days', icon: Contact },
    ];

    const dummyUsers = [
        { name: 'Dr. Sarah Webb', email: 's.webb@planetary.org', status: 'Active', start: '2023-10-12', end: '-', onboarding: 'Done' },
        { name: 'Cmdr. James T.', email: 'james@starfleet.com', status: 'Inactive', start: '2022-04-18', end: '2024-01-01', onboarding: 'Done' },
        { name: 'Elena Rostova', email: 'elena@roscosmos.ru', status: 'Active', start: '2024-01-14', end: '-', onboarding: 'Pending' },
    ];

    const dummyMessages = [
        { name: 'Atlas Corp', email: 'contact@atlas.com', preview: 'Requesting payload integration details for next quarter.', date: 'Oct 24, 2024' },
        { name: 'Nova Dynamics', email: 'hello@novadynamics.io', preview: 'Interested in exploring the planetary intelligence API.', date: 'Oct 22, 2024' },
    ];

    return (
        <div style={{ padding: '32px', maxWidth: '1440px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>

            {/* SECTION 1: STATS OVERVIEW CARDS */}
            <section
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '24px'
                }}
            >
                {stats.map((stat, i) => (
                    <div
                        key={i}
                        className="transition-all hover-lift"
                        style={{
                            backgroundColor: 'var(--bg-secondary)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '24px',
                            padding: '24px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                            cursor: 'default'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
                        onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="tag-text">{stat.label}</span>
                            <stat.icon size={20} color="var(--text-body)" />
                        </div>

                        <div style={{ fontSize: '2.5rem', fontWeight: 300, color: 'var(--text-heading)', lineHeight: 1 }}>
                            {stat.value}
                        </div>

                        <div style={{ fontSize: '0.875rem', color: 'var(--text-body-alt)' }}>
                            {stat.description}
                        </div>
                    </div>
                ))}
            </section>

            {/* SECTION 2: USERS TABLE */}
            <section
                style={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '24px',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '24px'
                }}
            >
                <h3 style={{ fontSize: '1.25rem', color: 'var(--text-heading)', fontWeight: 400 }}>User Management</h3>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '16px', color: 'var(--text-heading)', fontWeight: 400 }}>Name</th>
                                <th style={{ padding: '16px', color: 'var(--text-heading)', fontWeight: 400 }}>Email</th>
                                <th style={{ padding: '16px', color: 'var(--text-heading)', fontWeight: 400 }}>Status</th>
                                <th style={{ padding: '16px', color: 'var(--text-heading)', fontWeight: 400 }}>Start Date</th>
                                <th style={{ padding: '16px', color: 'var(--text-heading)', fontWeight: 400 }}>End Date</th>
                                <th style={{ padding: '16px', color: 'var(--text-heading)', fontWeight: 400 }}>Onboarding</th>
                                <th style={{ padding: '16px', color: 'var(--text-heading)', fontWeight: 400, textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dummyUsers.map((user, i) => (
                                <tr
                                    key={i}
                                    className="transition-all"
                                    style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'transparent', cursor: 'pointer' }}
                                    onMouseOver={(e) => {
                                        e.currentTarget.style.backgroundColor = 'rgba(0,0,9,0.3)';
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                    }}
                                    onMouseOut={(e) => {
                                        e.currentTarget.style.backgroundColor = 'transparent';
                                        e.currentTarget.style.transform = 'translateY(0)';
                                    }}
                                >
                                    <td style={{ padding: '16px', color: 'var(--text-heading)' }}>{user.name}</td>
                                    <td style={{ padding: '16px' }}>{user.email}</td>
                                    <td style={{ padding: '16px' }}>
                                        <span
                                            style={{
                                                display: 'inline-block',
                                                padding: '4px 12px',
                                                borderRadius: '9999px',
                                                fontSize: '0.75rem',
                                                fontWeight: 500,
                                                backgroundColor: user.status === 'Active' ? 'rgba(86, 143, 124, 0.15)' : 'transparent',
                                                color: user.status === 'Active' ? 'var(--accent-primary)' : 'var(--text-body)',
                                                border: '1px solid',
                                                borderColor: user.status === 'Active' ? 'rgba(86, 143, 124, 0.3)' : 'var(--border-color)'
                                            }}
                                        >
                                            {user.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px' }}>{user.start}</td>
                                    <td style={{ padding: '16px' }}>{user.end}</td>
                                    <td style={{ padding: '16px' }}>
                                        <span style={{ color: user.onboarding === 'Done' ? 'var(--text-heading)' : 'var(--text-body-alt)' }}>
                                            {user.onboarding}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                            <button
                                                style={{
                                                    backgroundColor: 'transparent',
                                                    border: '1px solid var(--border-color)',
                                                    color: 'var(--text-heading)',
                                                    padding: '6px 16px',
                                                    borderRadius: '9999px',
                                                    fontSize: '0.875rem'
                                                }}
                                                className="transition-all hover-lift"
                                                onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
                                                onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                                            >
                                                View
                                            </button>
                                            <button
                                                style={{
                                                    backgroundColor: 'transparent',
                                                    border: '1px solid var(--border-color)',
                                                    color: 'var(--text-body)',
                                                    padding: '6px 16px',
                                                    borderRadius: '9999px',
                                                    fontSize: '0.875rem'
                                                }}
                                                className="transition-all hover-lift"
                                                onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--text-heading)'}
                                                onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                                            >
                                                Disable
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* SECTION 3: CONTACT SUBMISSIONS */}
            <section
                style={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '24px',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                }}
            >
                <h3 style={{ fontSize: '1.25rem', color: 'var(--text-heading)', fontWeight: 400 }}>Contact Submissions</h3>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {dummyMessages.map((msg, i) => (
                        <div
                            key={i}
                            className="transition-all hover-lift"
                            style={{
                                padding: '20px 0',
                                borderBottom: i === dummyMessages.length - 1 ? 'none' : '1px solid var(--border-color)',
                                backgroundColor: 'transparent',
                                display: 'flex',
                                alignItems: 'flex-start',
                                justifyContent: 'space-between',
                                gap: '16px',
                                cursor: 'pointer'
                            }}
                        >
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ color: 'var(--text-heading)', fontWeight: 400 }}>{msg.name}</span>
                                    <span style={{ color: 'var(--text-body-alt)', fontSize: '0.875rem' }}>&middot; {msg.email}</span>
                                </div>
                                <p style={{ margin: 0, color: 'var(--text-body)' }}>{msg.preview}</p>
                            </div>
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-tag)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {msg.date}
                            </span>
                        </div>
                    ))}
                </div>
            </section>

        </div>
    );
}
