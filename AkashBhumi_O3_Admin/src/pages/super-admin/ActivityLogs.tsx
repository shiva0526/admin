import { useState, useEffect } from 'react';
import { Search, Calendar, FileText } from 'lucide-react';

interface LogEntry {
    _id?: string;
    adminId: string;
    adminName: string;
    action: string;
    details: string;
    timestamp: string;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export default function ActivityLogs() {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 15, total: 0, totalPages: 0 });
    const [loading, setLoading] = useState(true);
    const [adminFilter, setAdminFilter] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        fetchLogs();
    }, [pagination.page, adminFilter, startDate, endDate]);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: String(pagination.page),
                limit: '15',
            });
            if (adminFilter) params.set('adminName', adminFilter);
            if (startDate) params.set('startDate', startDate);
            if (endDate) params.set('endDate', endDate);

            const res = await fetch(`/api/super-admin/logs?${params}`, { credentials: 'include' });
            if (res.ok) {
                const data = await res.json();
                setLogs(data.logs);
                setPagination(data.pagination);
            }
        } catch (err) {
            console.error('Failed to fetch logs:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div>
            <div className="sa-card">
                <h3>
                    <FileText size={20} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                    Activity Logs
                </h3>

                {/* Filters */}
                <div className="sa-filter-bar">
                    <div className="sa-filter-group">
                        <label>Admin Name</label>
                        <div className="sa-search-wrapper" style={{ maxWidth: 240 }}>
                            <Search size={16} />
                            <input
                                type="text"
                                className="sa-search-input"
                                placeholder="Filter by admin..."
                                value={adminFilter}
                                onChange={e => setAdminFilter(e.target.value)}
                                style={{ maxWidth: 240 }}
                            />
                        </div>
                    </div>

                    <div className="sa-filter-group">
                        <label>
                            <Calendar size={12} style={{ marginRight: 4 }} />
                            Start Date
                        </label>
                        <input
                            type="date"
                            className="sa-dark-input"
                            value={startDate}
                            onChange={e => setStartDate(e.target.value)}
                            style={{ maxWidth: 180 }}
                        />
                    </div>

                    <div className="sa-filter-group">
                        <label>
                            <Calendar size={12} style={{ marginRight: 4 }} />
                            End Date
                        </label>
                        <input
                            type="date"
                            className="sa-dark-input"
                            value={endDate}
                            onChange={e => setEndDate(e.target.value)}
                            style={{ maxWidth: 180 }}
                        />
                    </div>
                </div>

                {/* Log Feed */}
                {loading ? (
                    <div className="sa-empty">
                        <div className="sa-spinner" style={{ margin: '0 auto', borderTopColor: 'var(--sa-accent)' }} />
                        <p style={{ marginTop: 16 }}>Loading logs...</p>
                    </div>
                ) : logs.length === 0 ? (
                    <div className="sa-empty">
                        <FileText size={48} />
                        <p>No activity logs found.</p>
                    </div>
                ) : (
                    <div>
                        {logs.map((log, i) => (
                            <div key={i} className="sa-feed-item">
                                <div className="sa-feed-dot" />
                                <div className="sa-feed-content">
                                    <div style={{ fontSize: '0.875rem', color: 'var(--sa-text-secondary)' }}>
                                        <strong>{log.adminName}</strong>
                                        <span style={{ margin: '0 6px', color: 'var(--sa-text-muted)' }}>→</span>
                                        <span style={{ color: 'var(--sa-accent)', fontWeight: 500 }}>{log.action}</span>
                                    </div>
                                    <p>{log.details}</p>
                                </div>
                                <span className="sa-feed-time">{formatTime(log.timestamp)}</span>
                            </div>
                        ))}

                        {/* Pagination */}
                        {pagination.totalPages > 1 && (
                            <div className="sa-pagination">
                                <button
                                    className="sa-page-btn"
                                    disabled={pagination.page <= 1}
                                    onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                                >
                                    ← Prev
                                </button>

                                {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
                                    const pageNum = i + 1;
                                    return (
                                        <button
                                            key={pageNum}
                                            className={`sa-page-btn ${pagination.page === pageNum ? 'active' : ''}`}
                                            onClick={() => setPagination(p => ({ ...p, page: pageNum }))}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}

                                <button
                                    className="sa-page-btn"
                                    disabled={pagination.page >= pagination.totalPages}
                                    onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                                >
                                    Next →
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
