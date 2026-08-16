import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import JobCard from '../components/JobCard';
import Navbar from '../components/Navbar';
import { getAllJobs, applyToJob, toggleFavorite as apiToggleFavorite } from '../services/api';

function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await getAllJobs();
      setJobs(res.data || []);
    } catch (error) {
      console.error('Error fetching jobs', error);
    }
  };

  const handleApply = async (jobId) => {
    try {
      await applyToJob(jobId);
      alert('Applied successfully');
    } catch (error) {
      alert(error?.response?.data?.message || 'Error applying to job');
    }
  };

  const toggleFavorite = async (jobId) => {
    try {
      await apiToggleFavorite(jobId);
      fetchJobs();
    } catch (error) {
      console.error(error);
    }
  };

  const filtered = jobs.filter((job) => {
    if (filterType !== 'all' && job.type !== filterType) return false;
    if (locationFilter && job.location && !job.location.toLowerCase().includes(locationFilter.toLowerCase())) return false;
    if (search && !job.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <Navbar />
      <h1>Browse Jobs</h1>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <input
          type="text"
          placeholder="Search by title"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: '8px', flex: 1 }}
        />
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} style={{ padding: '8px' }}>
          <option value="all">All</option>
          <option value="internship">Internship</option>
          <option value="full-time">Full Time</option>
        </select>
        <input
          type="text"
          placeholder="Location"
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          style={{ padding: '8px' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
        {filtered.map((job) => (
          <JobCard
            key={job._id}
            job={job}
            onView={() => navigate(`/jobs/${job._id}`)}
            onApply={() => handleApply(job._id)}
            onToggleFavorite={() => toggleFavorite(job._id)}
            isFavorite={!!job.isFavorited}
          />
        ))}
      </div>
    </div>
  );
}

export default JobsPage;
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllJobs, addFavorite, removeFavorite, applyToJob, checkFavorite } from '../services/api';
import JobCard from '../components/JobCard';
import Navbar from '../components/Navbar';

function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [favorites, setFavorites] = useState({});
  const navigate = useNavigate();
  
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  useEffect(() => {
    fetchJobs();
  }, [type]);

  const fetchJobs = async () => {
    try {
      const params = {};
      if (type) params.type = type;
      if (search) params.search = search;
      
      const response = await getAllJobs(params);
      setJobs(response.data.jobs || response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const toggleFavorite = async (jobId) => {
    if (!token || role !== 'student') {
      alert('Please login as student to save favorites');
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
      alert(error.response?.data?.message || 'Error');
    }
  };

  const handleApply = async (jobId) => {
    if (!token || role !== 'student') {
      alert('Please login as student to apply');
      return;
    }

    try {
      await applyToJob({ jobId });
      alert('Application submitted successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error applying');
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <Navbar />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h1>All Jobs</h1>
      </div>

      {/* Search & Filter */}
      <form onSubmit={handleSearch} style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search jobs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: '10px', width: '300px', marginRight: '10px' }}
        />
        <select value={type} onChange={(e) => setType(e.target.value)} style={{ padding: '10px' }}>
          <option value="">All Types</option>
          <option value="internship">Internship</option>
          <option value="full-time">Full Time</option>
        </select>
        <button type="submit" style={{ padding: '10px', marginLeft: '10px' }}>Search</button>
      </form>

      {/* Job List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {jobs.map((job) => (
          <JobCard
            key={job._id}
            job={job}
            onView={(id) => navigate(`/jobs/${id}`)}
            onToggleFavorite={toggleFavorite}
            onApply={handleApply}
            isFavorite={!!favorites[job._id]}
          />
        ))}
      </div>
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
                  <button onClick={() => handleApply(selectedJob._id)} style={{ marginRight: '10px' }}>
                    Apply Now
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