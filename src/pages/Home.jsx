import { useTheme } from "../contexts/ThemeContext.jsx"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext.jsx"
import "./Home.css"

const Home = () => {
    const {isDarkMode} = useTheme()
    const {user} = useAuth()
    const navigate = useNavigate()

    return (
        <div className={isDarkMode ? 'dark-mode' : ''}>
        <section className="hero">
            <div className="hero-content">
            <h1 className="hero-title">
                {user ? `Welcome back, ${user.first_name}!` : 'Mechanic Workshop Pro'}
            </h1>
            <p className="hero-subtitle">
                {user ? 'Manage your repair tickets and customer vehicles' : 'Professional automotive repair management system'}
            </p>
            <div className="hero-cta">
                {user ? (
                <>
                    <button className="btn-primary" onClick={() => navigate('/tickets')}>View Tickets</button>
                    <button className="btn-secondary" onClick={() => navigate('/tickets/create')}>Create Ticket</button>
                    <button className="btn-secondary" onClick={() => navigate('/profile')}>My Profile</button>
                </>
                ) : (
                <>
                    <button className="btn-primary" onClick={() => navigate('/login')}>Mechanic Login</button>
                    <button className="btn-secondary" onClick={() => navigate('/register')}>Register Workshop</button>
                </>
                )}
            </div>
            </div>
        </section>

        <section className="features">
            <h2>Workshop Features</h2>
            <div className="features-grid">
            <div className="feature-card">
                <div className="feature-icon"></div>
                <h3>Ticket Management</h3>
            </div>
            <div className="feature-card">
                <div className="feature-icon"></div>
                <h3>Workflow Tracking</h3>

            </div>
            <div className="feature-card">
                <div className="feature-icon"></div>
                <h3>Customer Management</h3>

            </div>
            <div className="feature-card">
                <div className="feature-icon"></div>
                <h3>Billing & Invoicing</h3>

            </div>
            </div>
        </section>

        {!user && (
            <section className="cta-section">

                <button className="btn-large" onClick={() => navigate('/register')}>Register Your Workshop</button>
            </section>
        )}
        </div>
    )
}

export default Home