import { useNavigate, NavLink } from "react-router-dom"
import { useTheme } from "../../contexts/ThemeContext.jsx"
import { useAuth } from "../../contexts/AuthContext.jsx"
import ThemeSwitch from "../themeswitch/ThemeSwitch.jsx"
import "./Navbar.css"

const Navbar = () => {
    const {isDarkMode} = useTheme()
    const {isAuthenticated, logout, user} = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <header className={isDarkMode ? 'mainDark' : 'mainLight'}>
        <h1 onClick={() => navigate('/')}>Mechanic Workshop</h1>
        <nav>
            <NavLink className={isDarkMode ? 'navLinkDark' : 'navLinkLight'} to="/">HOME</NavLink>
            {isAuthenticated ? 
            <>
                <NavLink className={isDarkMode ? 'navLinkDark' : 'navLinkLight'} to="/profile">PROFILE</NavLink>
                <NavLink className={isDarkMode ? 'navLinkDark' : 'navLinkLight'} to="/tickets">TICKETS</NavLink>
                {user?.role === 'admin' && (
                    <NavLink className={isDarkMode ? 'navLinkDark' : 'navLinkLight'} to="/mechanics">
                        MECHANICS
                    </NavLink>
                )}
                <p onClick={handleLogout} style={{cursor: 'pointer'}}>LOGOUT</p>
            </> : <>
            <NavLink className={isDarkMode ? 'navLinkDark' : 'navLinkLight'} to="/login">LOGIN</NavLink>
            <NavLink className={isDarkMode ? 'navLinkDark' : 'navLinkLight'} to="/register">REGISTER</NavLink>
            </>
            }
            <ThemeSwitch />
        </nav>
        </header>
    )
}

export default Navbar