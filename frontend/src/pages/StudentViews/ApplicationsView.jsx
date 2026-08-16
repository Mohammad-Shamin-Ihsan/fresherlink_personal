import { useState, useEffect, useCallback } from 'react';
import { getMyApplications } from '../../services/api';
import styles from './StudentView.module.css';
import '../../styles/SaaSCard.css';

export default function ApplicationsView() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchApplications = useCallback(async () => {
        try {
            setLoading(true);
            const response = await getMyApplications();
            setApplications(response.data);
        } catch (error) {
            console.error('Error fetching applications:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchApplications();
    }, [fetchApplications]);

    const getStatusStyle = (status) => {
        switch (status) {
            case 'shortlisted': return { backgroundColor: '#d1fae5', color: '#059669', border: '1px solid #a7f3d0' };
            case 'rejected': return { backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca' };
            default: return { backgroundColor: '#fef3c7', color: '#d97706', border: '1px solid #fde68a' };
        }
    };

    if (loading) return <div className={styles.loading}>Loading applications...</div>;

    return (
        <div className={styles.section}>
            <h2 style={{ fontSize: '1.875rem', fontWeight: '800', color: '#111827', marginBottom: '24px' }}>My Applications</h2>
            {applications.length === 0 ? (
                <div className="saas-card" style={{ textAlign: 'center', padding: '48px' }}>
                    <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>You haven't applied to any jobs yet. Start your journey today!</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                    {applications.map((app) => (
                        <div key={app._id} className="saas-card">
                            <h3 style={{ margin: '0 0 12px 0', fontSize: '1.25rem', fontWeight: '700', color: '#111827' }}>
                                {app.jobId?.title || 'Unknown Position'}
                            </h3>
                            <div style={{ fontSize: '0.95rem', color: '#4b5563', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <p style={{ margin: 0 }}><strong>🏢 Company:</strong> {app.jobId?.company?.name || 'N/A'}</p>
                                <p style={{ margin: 0 }}><strong>📅 Applied on:</strong> {new Date(app.createdAt).toLocaleDateString()}</p>
                                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontWeight: '600', color: '#374151' }}>Status:</span>
                                    <span className="saas-badge" style={getStatusStyle(app.status)}>
                                        {app.status.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
