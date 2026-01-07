import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRecommendedJobs } from '../../services/api';
import JobCard from '../../components/JobCard';
import styles from './StudentView.module.css';

export default function RecommendedView() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchRecommended = useCallback(async () => {
        try {
            setLoading(true);
            const response = await getRecommendedJobs();
            setJobs(response.data);
        } catch (error) {
            console.error('Error fetching recommendations:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRecommended();
    }, [fetchRecommended]);

    if (loading) return <div className={styles.loading}>Finding best matches...</div>;

    return (
        <div className={styles.section}>
            <h2 style={{ fontSize: '1.875rem', fontWeight: '800', color: '#111827', marginBottom: '8px' }}>Recommended For You</h2>
            <p style={{ color: '#6b7280', fontSize: '1.1rem', marginBottom: '32px' }}>Jobs matching your profile skills 🎯</p>

            {jobs.length === 0 ? (
                <div className="saas-card" style={{ textAlign: 'center', padding: '48px' }}>
                    <p style={{ color: '#6b7280', fontSize: '1.1rem', marginBottom: '20px' }}>No matches found yet.</p>
                    <button onClick={() => navigate('../profile')} className="saas-button-primary">
                        Update your profile to get better matches
                    </button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                    {jobs.map((job) => (
                        <JobCard
                            key={job._id}
                            job={job}
                            onView={(id) => navigate(`/jobs/${id}`)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}