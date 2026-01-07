import React from 'react';
import { isDeadlineNear } from '../hooks/useJobUtils';
import VerificationBadge from './VerificationBadge';
import '../styles/SaaSCard.css';

function JobCard({ job, onView, onApply, onToggleFavorite, isFavorite, removeMode = false, isApplied = false }) {

  return (
    <div key={job._id} className="saas-card">
      {isDeadlineNear(job.deadline) && (
        <span className="saas-badge" style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          backgroundColor: '#fee2e2',
          color: '#ef4444',
          border: '1px solid #fecaca'
        }}>
          ⚠️ Deadline Soon
        </span>
      )}

      <h3 style={{ margin: '0 0 12px 0', display: 'flex', alignItems: 'center', fontSize: '1.25rem', fontWeight: '700', color: '#111827' }}>
        {job.title}
        {job.companyId?.isVerified && <VerificationBadge size={20} />}
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px', fontSize: '0.9rem', color: '#4b5563' }}>
        <div><strong>🏢 Company:</strong> {job.companyId?.name || job.companyId?.email}</div>
        <div><strong>📍 Location:</strong> {job.location || 'Remote'}</div>
        <div><strong>💼 Type:</strong> {job.type}</div>
        <div><strong>💰 Salary:</strong> {job.salary || 'Competitive'}</div>
      </div>

      <p style={{ fontSize: '0.95rem', color: '#374151', lineHeight: '1.5', margin: '0 0 20px 0' }}>
        {job.description?.substring(0, 120)}...
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderTop: '1px solid #f3f4f6', paddingTop: '16px' }}>
        <button onClick={() => onView?.(job._id)} className="saas-button-secondary">
          View Details
        </button>

        {onToggleFavorite && !removeMode && (
          <button
            onClick={() => onToggleFavorite(job._id)}
            style={{
              backgroundColor: 'transparent',
              color: isFavorite ? '#f59e0b' : '#9ca3af',
              border: 'none',
              fontSize: '22px',
              cursor: 'pointer',
              display: 'flex',
              padding: '0'
            }}
          >
            {isFavorite ? '★' : '☆'}
          </button>
        )}

        {onToggleFavorite && removeMode && (
          <button onClick={() => onToggleFavorite(job._id)} style={{ backgroundColor: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '10px', padding: '8px 16px', fontWeight: '600', cursor: 'pointer' }}>
            Remove
          </button>
        )}

        <div style={{ marginLeft: 'auto' }}>
          {onApply && (
            <button
              onClick={() => !isApplied && onApply(job._id)}
              className={isApplied ? "" : "saas-button-primary"}
              style={isApplied ? {
                backgroundColor: '#f3f4f6',
                color: '#9ca3af',
                padding: '8px 16px',
                borderRadius: '10px',
                border: 'none',
                cursor: 'default',
                fontWeight: '600'
              } : {}}
              disabled={isApplied}
            >
              {isApplied ? 'Applied' : 'Apply Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default JobCard;
