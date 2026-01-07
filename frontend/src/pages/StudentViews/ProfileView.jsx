import { useState, useEffect, useCallback } from 'react';
import { useCard } from '../../App';
import { getProfile, updateProfile } from '../../services/api';
import styles from './StudentView.module.css';
import '../../styles/SaaSCard.css';

export default function ProfileView() {
    const showCard = useCard();
    // UI States
    const [profile, setProfile] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);

    // Form / display states
    const [name, setName] = useState('');
    const [headline, setHeadline] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [currentLocation, setCurrentLocation] = useState('');
    const [permanentLocation, setPermanentLocation] = useState('');

    // Education
    const [eduInstitution, setEduInstitution] = useState('');
    const [eduDegree, setEduDegree] = useState('');
    const [eduMajor, setEduMajor] = useState('');
    const [eduGraduationYear, setEduGraduationYear] = useState('');
    const [eduCgpa, setEduCgpa] = useState('');
    const [eduExtraCurricular, setEduExtraCurricular] = useState('');

    // Experience
    const [experience, setExperience] = useState('');

    // Social links
    const [github, setGithub] = useState('');
    const [linkedin, setLinkedin] = useState('');
    const [portfolio, setPortfolio] = useState('');

    // Skills (comma-separated inputs)
    const [technicalSkillsText, setTechnicalSkillsText] = useState('');
    const [softSkillsText, setSoftSkillsText] = useState('');

    const [photo, setPhoto] = useState(null);
    const [resume, setResume] = useState(null);

    // 1. Declare fetchProfile first
    const fetchProfile = useCallback(async () => {
        try {
            setLoading(true);
            const response = await getProfile();
            const data = response.data;

            setProfile(data);
            setName(data.name || '');
            setHeadline(data.headline || '');
            setPhoneNumber(data.phoneNumber || '');
            setCurrentLocation(data.currentLocation || '');
            setPermanentLocation(data.permanentLocation || '');

            // Education object
            setEduInstitution(data.education?.institution || '');
            setEduDegree(data.education?.degree || '');
            setEduMajor(data.education?.major || '');
            setEduGraduationYear(data.education?.graduationYear || '');
            setEduCgpa(data.education?.cgpa || '');
            setEduExtraCurricular(data.education?.extraCurricular || '');

            setExperience(data.experience || 'N/A');

            setGithub(data.socialLinks?.github || '');
            setLinkedin(data.socialLinks?.linkedin || '');
            setPortfolio(data.socialLinks?.portfolio || '');

            setTechnicalSkillsText((data.technicalSkills && data.technicalSkills.join(', ')) || '');
            setSoftSkillsText((data.softSkills && data.softSkills.join(', ')) || '');

            setIsEditing(false);
        } catch (e) {
            console.log('No profile yet or error fetching', e);
            setProfile(null);
            setIsEditing(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        const formData = new FormData();

        formData.append('name', name);
        formData.append('headline', headline);
        formData.append('phoneNumber', phoneNumber);
        formData.append('currentLocation', currentLocation);
        formData.append('permanentLocation', permanentLocation);

        // Education as JSON
        const education = {
            institution: eduInstitution,
            degree: eduDegree,
            major: eduMajor,
            graduationYear: eduGraduationYear,
            cgpa: eduCgpa,
            extraCurricular: eduExtraCurricular
        };
        formData.append('education', JSON.stringify(education));

        // Experience
        if (experience) formData.append('experience', JSON.stringify(experience));

        // Social links
        const socialLinks = { github, linkedin, portfolio };
        formData.append('socialLinks', JSON.stringify(socialLinks));

        // Skills -> arrays
        const techArray = technicalSkillsText.split(',').map(s => s.trim()).filter(Boolean);
        const softArray = softSkillsText.split(',').map(s => s.trim()).filter(Boolean);
        formData.append('technicalSkills', JSON.stringify(techArray));
        formData.append('softSkills', JSON.stringify(softArray));

        if (photo) formData.append('photo', photo);
        if (resume) formData.append('resume', resume);

        try {
            const response = await updateProfile(formData);
            setProfile(response.data.profile || response.data);
            setIsEditing(false);
            showCard('Profile updated successfully!', 'info');
        } catch (e) {
            console.error('Error updating profile', e);
            showCard(e.response?.data?.message || 'Error updating profile', 'error');
        }
    };

    if (loading) return <div className={styles.loading}>Loading profile...</div>;

    return (
        <div className={styles.section} style={{ padding: '0 20px' }}>
            {profile && !isEditing ? (
                /* DISPLAY MODE */
                <div className="saas-card" style={{ maxWidth: '900px', margin: '0 auto', background: 'var(--saas-card-bg)' }}>
                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', marginBottom: '32px' }}>
                        <div style={{ flex: '0 0 140px' }}>
                            {profile.photo ? (
                                <img
                                    src={`http://localhost:5000/${(profile.photo && profile.photo.startsWith('uploads/')) ? profile.photo : `uploads/profile_pictures/${profile.photo}`}`}
                                    style={{ width: '140px', height: '140px', borderRadius: '50%', objectFit: 'cover', border: '4px solid #fff', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                    alt="Profile"
                                />
                            ) : (
                                <div style={{ width: '140px', height: '140px', borderRadius: '50%', backgroundColor: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', fontWeight: '800', color: '#9ca3af', border: '4px solid #fff', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>{(profile.name || 'U').charAt(0)}</div>
                            )}
                        </div>

                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h1 style={{ margin: 0, fontSize: '2rem', fontWeight: '800', color: '#111827' }}>{profile.name}</h1>
                                    <p style={{ margin: '8px 0', color: '#4b5563', fontSize: '1.1rem', fontWeight: '500' }}>{profile.headline || 'No headline set'}</p>
                                </div>
                                <button onClick={() => setIsEditing(true)} className="saas-button-secondary">Edit Profile</button>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '16px' }}>
                                <div style={{ fontSize: '0.9rem', color: '#6b7280' }}><strong>📍 Current:</strong> {profile.currentLocation || 'Not provided'}</div>
                                <div style={{ fontSize: '0.9rem', color: '#6b7280' }}><strong>🏠 Permanent:</strong> {profile.permanentLocation || 'Not provided'}</div>
                                <div style={{ fontSize: '0.9rem', color: '#6b7280' }}><strong>📞 Phone:</strong> {profile.phoneNumber || 'Not provided'}</div>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
                        <div>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#111827', borderBottom: '2px solid #f3f4f6', paddingBottom: '8px', marginBottom: '16px' }}>Education</h3>
                            <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '12px', border: '1px solid #f3f4f6' }}>
                                <p style={{ margin: '0 0 8px 0' }}><strong>{profile.education?.institution || 'Not provided'}</strong></p>
                                <p style={{ margin: '4px 0', fontSize: '0.9rem', color: '#4b5563' }}>{profile.education?.degree} in {profile.education?.major}</p>
                                <p style={{ margin: '4px 0', fontSize: '0.85rem', color: '#6b7280' }}>Class of {profile.education?.graduationYear} • GPA: {profile.education?.cgpa}</p>
                                {profile.education?.extraCurricular && (
                                    <p style={{ margin: '8px 0 0 0', fontSize: '0.85rem', fontStyle: 'italic', color: '#6b7280' }}>"{profile.education.extraCurricular}"</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#111827', borderBottom: '2px solid #f3f4f6', paddingBottom: '8px', marginBottom: '16px' }}>Experience</h3>
                            <div style={{ padding: '0 8px' }}>
                                <p style={{ fontSize: '0.95rem', color: '#374151', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{profile.experience || 'No experience details added yet.'}</p>
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: '32px' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#111827', borderBottom: '2px solid #f3f4f6', paddingBottom: '8px', marginBottom: '16px' }}>Skills & Socials</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                <div>
                                    <h4 style={{ fontSize: '0.9rem', color: '#6b7280', margin: '0 0 12px 0', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Technical Expertise</h4>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        {(profile.technicalSkills || []).length > 0 ? (
                                            (profile.technicalSkills || []).map((s, i) => (
                                                <span key={i} style={{ background: '#eff6ff', color: '#2563eb', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', border: '1px solid #dbeafe' }}>{s}</span>
                                            ))
                                        ) : (
                                            <span style={{ fontSize: '0.85rem', color: '#9ca3af', fontStyle: 'italic' }}>No technical skills listed</span>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <h4 style={{ fontSize: '0.9rem', color: '#6b7280', margin: '0 0 12px 0', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Soft Skills</h4>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        {(profile.softSkills || []).length > 0 ? (
                                            (profile.softSkills || []).map((s, i) => (
                                                <span key={i} style={{ background: '#f0fdf4', color: '#16a34a', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', border: '1px solid #dcfce7' }}>{s}</span>
                                            ))
                                        ) : (
                                            <span style={{ fontSize: '0.85rem', color: '#9ca3af', fontStyle: 'italic' }}>No soft skills listed</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h4 style={{ fontSize: '0.9rem', color: '#6b7280', margin: '0 0 12px 0', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Connect</h4>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                                    {profile.socialLinks?.github && <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer" className="saas-button-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}><span>GitHub</span></a>}
                                    {profile.socialLinks?.linkedin && <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="saas-button-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}><span>LinkedIn</span></a>}
                                    {profile.socialLinks?.portfolio && <a href={profile.socialLinks.portfolio} target="_blank" rel="noopener noreferrer" className="saas-button-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}><span>Portfolio</span></a>}
                                </div>
                                {profile.resume && (
                                    <div style={{ marginTop: '24px' }}>
                                        <a
                                            href={`http://localhost:5000/${(profile.resume && profile.resume.startsWith('uploads/')) ? profile.resume : `uploads/resumes/${profile.resume}`}`}
                                            target="_blank" rel="noopener noreferrer"
                                            className="saas-button-primary"
                                            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 24px', fontSize: '0.9rem', textDecoration: 'none' }}
                                        >
                                            📄 Download Resume
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                /* EDIT MODE */
                <form onSubmit={handleUpdateProfile} className={styles.form}>
                    <h2 className={styles.formTitle}>{profile ? 'Edit Profile' : 'Create Profile'}</h2>

                    <div className={styles.inputGroup}>
                        <label>Full Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Professional Headline</label>
                        <input type="text" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g., Fullstack Developer" />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Phone Number</label>
                        <input type="text" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="+880 111 111 1111" />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Current Location</label>
                        <input type="text" value={currentLocation} onChange={(e) => setCurrentLocation(e.target.value)} />
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Permanent Location</label>
                        <input type="text" value={permanentLocation} onChange={(e) => setPermanentLocation(e.target.value)} />
                    </div>

                    <hr />

                    <h3 className={styles.sectionTitle}>Education</h3>
                    <div className={styles.inputGroup}>
                        <label>Institution</label>
                        <input type="text" value={eduInstitution} onChange={(e) => setEduInstitution(e.target.value)} />
                    </div>
                    <div className={styles.inputGroup}>
                        <label>Degree</label>
                        <input type="text" value={eduDegree} onChange={(e) => setEduDegree(e.target.value)} />
                    </div>
                    <div className={styles.inputGroup}>
                        <label>Major / Department</label>
                        <input type="text" value={eduMajor} onChange={(e) => setEduMajor(e.target.value)} />
                    </div>
                    <div className={styles.inputGroup}>
                        <label>Graduation Year</label>
                        <input type="text" value={eduGraduationYear} onChange={(e) => setEduGraduationYear(e.target.value)} />
                    </div>
                    <div className={styles.inputGroup}>
                        <label>CGPA</label>
                        <input type="text" value={eduCgpa} onChange={(e) => setEduCgpa(e.target.value)} />
                    </div>
                    <div className={styles.inputGroup}>
                        <label>Extra Curricular</label>
                        <input type="text" value={eduExtraCurricular} onChange={(e) => setEduExtraCurricular(e.target.value)} />
                    </div>

                    <hr />

                    <h3 className={styles.sectionTitle}>Experience</h3>
                    <div className={styles.inputGroup}>
                        <label>Experience</label>
                        <textarea value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="Describe your experience (or N/A)" />
                    </div>

                    <hr />

                    <h3 className={styles.sectionTitle}>Social Links</h3>
                    <div className={styles.inputGroup}><label>GitHub</label><input type="url" value={github} onChange={(e) => setGithub(e.target.value)} /></div>
                    <div className={styles.inputGroup}><label>LinkedIn</label><input type="url" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} /></div>
                    <div className={styles.inputGroup}><label>Portfolio</label><input type="url" value={portfolio} onChange={(e) => setPortfolio(e.target.value)} /></div>

                    <hr />

                    <h3 className={styles.sectionTitle}>Skills</h3>
                    <div className={styles.inputGroup}>
                        <label>Technical Skills (comma separated)</label>
                        <input type="text" value={technicalSkillsText} onChange={(e) => setTechnicalSkillsText(e.target.value)} placeholder="React, Node, MongoDB" />
                    </div>
                    <div className={styles.inputGroup}>
                        <label>Soft Skills (comma separated)</label>
                        <input type="text" value={softSkillsText} onChange={(e) => setSoftSkillsText(e.target.value)} placeholder="Communication, Teamwork" />
                    </div>

                    <div className={styles.fileGroup}>
                        <label>Profile Photo</label>
                        <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} />
                    </div>

                    <div className={styles.fileGroup}>
                        <label>Resume (PDF)</label>
                        <input type="file" accept=".pdf" onChange={(e) => setResume(e.target.files[0])} />
                    </div>

                    <div className={styles.buttonActions}>
                        <button type="submit" className={styles.saveBtn}>Save Profile</button>
                        {profile && (
                            <button type="button" onClick={() => setIsEditing(false)} className={styles.cancelBtn}>
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            )}
        </div>
    );
}