import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../../contexts/AuthContext.jsx"
import "./LoginForm.css" // Create this CSS file for styling

const LoginForm = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [formError, setFormError] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const { login, error: authError } = useAuth()
    const navigate = useNavigate()

    const validateForm = () => {
        if (!email.trim()) {
            setFormError("Email is required")
            return false
        }
        if (!email.includes('@')) {
            setFormError("Please enter a valid email address")
            return false
        }
        if (!password.trim()) {
            setFormError("Password is required")
            return false
        }
        return true
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setFormError("")
        
        if (!validateForm()) {
            return
        }
        
        setIsSubmitting(true)
        
        try {
            console.log(`Attempting login for: ${email}`)
            const result = await login(email, password)
            
            if (result.success) {
                console.log('Login successful, redirecting...')
                // Add a small delay to ensure auth state updates
                setTimeout(() => {
                    navigate('/', { replace: true })
                }, 100)
            } else {
                setFormError(result.error || "Login failed. Please try again.")
            }
        } catch (error) {
            console.error('Login error:', error)
            setFormError("An unexpected error occurred. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
    }

    // Simple form reset
    const handleReset = () => {
        setEmail("")
        setPassword("")
        setFormError("")
    }

    return (
        <div className="login-container">
            <div className="login-card">
                <h2 className="login-title">Mechanic Login</h2>
                <p className="login-subtitle">Access your workshop management system</p>
                
                {/* Display errors */}
                {(formError || authError) && (
                    <div className="error-message">
                        {formError || authError}
                    </div>
                )}
                
                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label htmlFor="email" className="form-label">Email</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="Enter your email"
                            onChange={event => setEmail(event.target.value)}
                            value={email}
                            className="form-input"
                            disabled={isSubmitting}
                            autoComplete="email"
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="password" className="form-label">Password</label>
                        <input
                            type="password"
                            id="password"
                            placeholder="Enter your password"
                            onChange={event => setPassword(event.target.value)}
                            value={password}
                            className="form-input"
                            disabled={isSubmitting}
                            autoComplete="current-password"
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        className="btn-primary login-button"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <span className="spinner"></span>
                                Logging in...
                            </>
                        ) : 'Login'}
                    </button>
                    
                    <button 
                        type="button" 
                        className="btn-secondary"
                        onClick={handleReset}
                        disabled={isSubmitting}
                    >
                        Clear Form
                    </button>
                </form>
                
                <div className="login-footer">
                    <p>Don't have an account? <Link to='/register' className="link">Sign up here!</Link></p>
                    <p className="forgot-password">
                        <Link to='/forgot-password' className="link">Forgot your password?</Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default LoginForm