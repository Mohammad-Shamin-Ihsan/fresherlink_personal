import { useState, useEffect } from 'react';
import { useCard } from '../App';
import { useNavigate } from 'react-router-dom';
import { getProfile, deleteAccount } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function PrivacyPage() {
    const showCard = useCard();
    const { logout } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [profileData, setProfileData] = useState(null);

    // Delete Account State
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const response = await getProfile();
                setProfileData(response.data);
            } catch (error) {
                console.error("Failed to load privacy data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchUserData();
    }, []);

    const handleDeleteAccount = async () => {
        try {
            await deleteAccount();
            logout();
            navigate('/');
            showCard('Account deleted successfully.', 'info');
        } catch (error) {
            console.error(error);
            showCard('Failed to delete account. Please try again.', 'error');
        }
    };

    if (loading) return <div style={{ padding: '40px' }}>Loading...</div>;

    return (
        <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px', border: '1px solid #ddd', borderRadius: '8px', backgroundColor: '#fff' }}>
            <h2 style={{ marginBottom: '24px' }}>Privacy Settings</h2>

            {/* EMAIL SECTION */}
            <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>Registered Email</label>
                <div style={{ padding: '10px', backgroundColor: '#f3f4f6', borderRadius: '4px', border: '1px solid #e5e7eb', color: '#555' }}>
                    {profileData?.userId?.email || 'Loading...'}
                </div>
            </div>

            {/* PASSWORD RESET SECTION */}
            <hr style={{ margin: '24px 0', borderColor: '#eee' }} />
            <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Password Security</h3>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                    <div style={{ padding: '8px 12px', backgroundColor: '#f3f4f6', borderRadius: '4px', fontFamily: 'monospace', letterSpacing: '2px' }}>
                        ********
                    </div>
                </div>
                <button
                    disabled
                    title="Password reset via email isn't set up yet"
                    style={{ padding: '8px 16px', cursor: 'not-allowed', backgroundColor: '#9ca3af', color: 'white', border: 'none', borderRadius: '4px' }}
                >
                    Reset Password
                </button>
            </div>
            <p style={{ fontSize: '13px', color: '#9ca3af', marginTop: '8px' }}>
                Email-based password reset is not available yet.
            </p>

            {/* DELETE ACCOUNT SECTION */}
            <hr style={{ margin: '24px 0', borderColor: '#eee' }} />
            <h3 style={{ marginBottom: '16px', fontSize: '1.1rem', color: '#ef4444' }}>Danger Zone</h3>

            <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '12px' }}>
                Once you delete your account, there is no going back. Please be certain.
            </p>

            <button
                onClick={() => setShowDeleteModal(true)}
                style={{ backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
            >
                Delete Account
            </button>

            {/* DELETE MODAL */}
            {showDeleteModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000
                }}>
                    <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', maxWidth: '400px', width: '90%' }}>
                        <h3 style={{ marginTop: 0, color: '#ef4444' }}>Delete Account?</h3>
                        <p>Are you sure you want to delete your account permanently? This action cannot be undone.</p>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                style={{ padding: '8px 16px', backgroundColor: '#fff', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer' }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteAccount}
                                style={{ padding: '8px 16px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                            >
                                Yes, Delete It
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
