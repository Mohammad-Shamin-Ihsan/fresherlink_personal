import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCard } from '../App';
import JobCard from '../components/JobCard';
import { addFavorite, applyToJob, getAllJobs, getFavorites, getMyApplications, removeFavorite } from '../services/api';
//import Navbar from '../components/Navbar';

function JobsPage() {
  const showCard = useCard();
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [favorites, setFavorites] = useState({});
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  useEffect(() => {
    if (token && role === 'student') {
      fetchAppliedJobs();
      fetchFavorites();
    }
  }, [token, role]);

  const fetchAppliedJobs = async () => {
    try {
      const { data } = await getMyApplications();
      // Assuming data is an array of application objects, each with a jobId
      const ids = new Set(data.map(app => app.jobId._id || app.jobId));
      setAppliedJobIds(ids);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const fetchFavorites = async () => {
    try {
      const { data } = await getFavorites();
      const favMap = {};
      data.forEach(job => {
        if (job && job._id) {
          favMap[job._id] = true;
        }
      });
      setFavorites(favMap);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [type]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('search') || '';
    if (q) {
      setSearch(q);
      fetchJobs(q);
    } else {
      // If no search param, fetch all (or apply current type filter)
      fetchJobs();
    }
  }, [location.search]);

  const fetchJobs = async (overrideSearch) => {
    try {
      const params = {};
      if (type) params.type = type;
      const searchTerm = overrideSearch !== undefined ? overrideSearch : search;
      if (searchTerm) params.search = searchTerm;

      const response = await getAllJobs(params);
      setJobs(response.data.jobs || response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    navigate(`/jobs${q ? '?search=' + encodeURIComponent(q) : ''}`);
    fetchJobs(q);
  };

  const toggleFavorite = async (jobId) => {
    if (!token || role !== 'student') {
      showCard('Please login as student to save favorites', 'error');
      return;
    }

    try {
      if (favorites[jobId]) {
        await removeFavorite(jobId);
        setFavorites({ ...favorites, [jobId]: false });
      } else {
        await addFavorite(jobId);
        setFavorites({ ...favorites, [jobId]: true });
      }
    } catch (error) {
      showCard(error.response?.data?.message || 'Error', 'error');
    }
  };

  const handleApply = async (jobId) => {
    if (!token || role !== 'student') {
      showCard('Please login as student to apply', 'error');
      return;
    }

    try {
      await applyToJob(jobId, {});
      showCard('Application submitted successfully!', 'info');
      setAppliedJobIds(prev => new Set(prev).add(jobId));
    } catch (error) {
      showCard(error.response?.data?.message || 'Error applying', 'error');
    }
  };

  return (
    <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto', fontFamily: "'Inter', sans-serif" }}>
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#111827', margin: '0 0 8px 0' }}>Explore Opportunities</h1>
        <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>Find your next career move with our curated job listings.</p>
      </div>

      {/* Search & Filter */}
      <div className="saas-card" style={{ marginBottom: '40px', padding: '20px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}>🔍</span>
            <input
              type="text"
              placeholder="Search by job title or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 12px 12px 40px',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                fontSize: '0.95rem',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => e.target.style.borderColor = '#2563eb'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>

          <div style={{ minWidth: '160px' }}>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                fontSize: '0.95rem',
                backgroundColor: 'white',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="">All Job Types</option>
              <option value="internship">Internship</option>
              <option value="full-time">Full Time</option>
            </select>
          </div>

          <button type="submit" className="saas-button-primary" style={{ padding: '12px 24px' }}>
            Search Jobs
          </button>
        </form>
      </div>

      {/* Job List */}
      {jobs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <p style={{ color: '#9ca3af', fontSize: '1.2rem' }}>No jobs found matching your criteria.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {jobs.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              onView={(id) => navigate(`/jobs/${id}`)}
              onToggleFavorite={toggleFavorite}
              onApply={handleApply}
              isFavorite={!!favorites[job._id]}
              isApplied={appliedJobIds.has(job._id)}
            />
          ))}
        </div>
      )}
      {/* Job Details Modal */}
      {selectedJob && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '30px',
            borderRadius: '10px',
            maxWidth: '600px',
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <h2>{selectedJob.title}</h2>
            <p><strong>Type:</strong> {selectedJob.type}</p>
            <p><strong>Location:</strong> {selectedJob.location}</p>
            <p><strong>Salary:</strong> {selectedJob.salary}</p>
            <p><strong>Deadline:</strong> {selectedJob.deadline ? new Date(selectedJob.deadline).toLocaleDateString() : 'N/A'}</p>
            <h3>Description:</h3>
            <p>{selectedJob.description}</p>
            <h3>Requirements:</h3>
            <p>{selectedJob.requirements}</p>

            <div style={{ marginTop: '20px' }}>
              {token && role === 'student' && (
                <>
                  <button
                    onClick={() => !appliedJobIds.has(selectedJob._id) && handleApply(selectedJob._id)}
                    style={{ marginRight: '10px', backgroundColor: appliedJobIds.has(selectedJob._id) ? '#6c757d' : '', cursor: appliedJobIds.has(selectedJob._id) ? 'default' : 'pointer' }}
                    disabled={appliedJobIds.has(selectedJob._id)}
                  >
                    {appliedJobIds.has(selectedJob._id) ? 'Applied' : 'Apply Now'}
                  </button>
                  <button onClick={() => toggleFavorite(selectedJob._id)}>
                    {favorites[selectedJob._id] ? 'Remove from Favorites' : 'Add to Favorites'}
                  </button>
                </>
              )}
              <button onClick={() => setSelectedJob(null)} style={{ marginLeft: '10px' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobsPage;