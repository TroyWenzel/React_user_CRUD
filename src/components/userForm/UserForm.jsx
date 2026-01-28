import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTheme } from "../../contexts/ThemeContext.jsx"
import "./UserForm.css"

const UserForm = ({ submitFunction, isRegister = true }) => {
    const navigate = useNavigate()
    const {isDarkMode} = useTheme()

    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        address: '',
        salary: ''
    })

    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = event => {
        const {name, value} = event.target
        setFormData(prevData => ({...prevData, [name]:value}))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setLoading(true)

        try {
            if (!formData.first_name || !formData.last_name || !formData.email || 
                !formData.password || !formData.salary) {
                setError('Please fill in all required fields')
                setLoading(false)
                return
            }

            const submitData = {
                first_name: formData.first_name,
                last_name: formData.last_name,
                email: formData.email,
                password: formData.password,
                address: formData.address || '',
                salary: parseFloat(formData.salary)  
            }

            console.log('Submitting data:', submitData)

            const result = await submitFunction(submitData)
            
            if (result && result.success) {
                if (isRegister) {
                    alert(result.message || 'Registration successful! Please login.')
                    navigate('/login')
                } else {
                    alert(result.message || 'Profile updated successfully!')
                    navigate('/profile')
                }
            } else {
                setError(result?.error || 'Registration failed. Please try again.')
            }
        } catch (err) {
            console.error('Form submission error:', err)
            setError(err.message || 'An unexpected error occurred')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={isDarkMode ? 'dark-mode' : ''}>
            <h1>{isRegister ? "Sign Up" : "Update Profile"}</h1>
            
            {error && (
                <div style={{
                    color: 'red',
                    backgroundColor: '#ffebee',
                    padding: '10px',
                    marginBottom: '15px',
                    borderRadius: '4px',
                    border: '1px solid #ffcdd2'
                }}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <input 
                    type="text"
                    name="first_name"
                    placeholder="First Name *"
                    onChange={handleChange}
                    value={formData.first_name}
                    required
                />

                <input 
                    type="text"
                    name="last_name"
                    placeholder="Last Name *"
                    onChange={handleChange}
                    value={formData.last_name}
                    required
                />

                <input 
                    type="email"
                    name="email"
                    placeholder="Email *"
                    onChange={handleChange}
                    value={formData.email}
                    required
                />

                <input 
                    type="password"
                    name="password"
                    placeholder="Password *"
                    onChange={handleChange}
                    value={formData.password}
                    required={isRegister}
                />

                <input 
                    type="number"
                    name="salary"
                    placeholder="Hourly Rate / Salary * ($)"
                    onChange={handleChange}
                    value={formData.salary}
                    step="0.01"
                    min="0"
                    required
                />

                <input 
                    type="text"
                    name="address"
                    placeholder="Address (optional)"
                    onChange={handleChange}
                    value={formData.address}
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Submitting...' : 'Submit'}
                </button>
            </form>

            {isRegister && (
                <p style={{ marginTop: '15px' }}>
                    Already have an account? <a href="/login">Login here</a>
                </p>
            )}
        </div>
    )
}

export default UserForm