import { useAuth } from "../contexts/AuthContext.jsx"
import { useNavigate } from "react-router-dom"
import "./Profile.css"
import { useTheme } from "../contexts/ThemeContext.jsx"

const Profile = () => {
    const navigate = useNavigate()
    const {user, deleteUser, loading, error} = useAuth()
    const {isDarkMode} = useTheme()

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            const result = await deleteUser()
            if (result.success) {
                navigate('/')
            } else {
                alert(`Failed to delete account: ${result.error}`)
            }
        }
    }

    // Show loading state
    if (loading) {
        return (
            <div className={isDarkMode ? 'dark-mode' : ''}>
                <div className="profile-container">
                    <div className="profile-header">
                        <h1>Loading...</h1>
                    </div>
                </div>
            </div>
        )
    }

    // Show error or redirect if no user
    if (!user) {
        return (
            <div className={isDarkMode ? 'dark-mode' : ''}>
                <div className="profile-container">
                    <div className="profile-header">
                        <h1>Not Logged In</h1>
                        <p>Please log in to view your profile.</p>
                        {error && <p className="error-message">{error}</p>}
                        <button className="btn-primary" onClick={() => navigate('/login')}>
                            Go to Login
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className={isDarkMode ? 'dark-mode' : ''}>
            <div className="profile-container">
                <div className="profile-header">
                    <h1>Profile</h1>
                    <p className="profile-name">
                        {user.first_name || 'N/A'} {user.last_name || 'N/A'}
                    </p>
                </div>

                {error && (
                    <div className="error-banner">
                        <p>{error}</p>
                    </div>
                )}

                <div className="profile-card">
                    <div className="profile-info">
                        <div className="info-item">
                            <label>First Name</label>
                            <p>{user.first_name || 'N/A'}</p>
                        </div>
                        <div className="info-item">
                            <label>Last Name</label>
                            <p>{user.last_name || 'N/A'}</p>
                        </div>
                        <div className="info-item">
                            <label>Email</label>
                            <p>{user.email || 'N/A'}</p>
                        </div>
                        <div className="info-item">
                            <label>Date of Birth</label>
                            <p>{user.DOB || 'N/A'}</p>
                        </div>
                        <div className="info-item">
                            <label>Address</label>
                            <p>{user.address || 'N/A'}</p>
                        </div>
                        <div className="info-item">
                            <label>User ID</label>
                            <p>{user.id || 'N/A'}</p>
                        </div>
                        {/* Add mechanic-specific fields */}
                        <div className="info-item">
                            <label>Specialization</label>
                            <p>{user.specialization || 'General Mechanic'}</p>
                        </div>
                        <div className="info-item">
                            <label>Experience</label>
                            <p>{user.years_experience ? `${user.years_experience} years` : 'N/A'}</p>
                        </div>
                    </div>

                    <div className="profile-actions">
                        <button className="btn-update" onClick={() => navigate('/profile/update')}>
                            Update Profile
                        </button>
                        <button className="btn-delete" onClick={handleDelete}>
                            Delete Account
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Profile