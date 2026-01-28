import {createContext, useContext, useEffect, useState} from 'react'

// Step 1: Create the context
const AuthContext = createContext()

// Step 2: Create useAuth hook to consume this context
export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

// Step 3: Create AuthProvider
export const AuthProvider = ({children}) => {
    const [token, setToken] = useState(null)
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    // Grab already logged in user and fetch their profile
    useEffect(() => {
        const initAuth = async () => {
            try {
                const savedToken = localStorage.getItem('token')

                if (savedToken && savedToken !== 'undefined' && savedToken !== 'null') {
                    setToken(savedToken)
                    
                    // Fetch the user's profile using the token
                    try {
                        const response = await fetch("http://127.0.0.1:5000/mechanics/profile", {
                            method: 'GET',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': 'Bearer ' + savedToken
                            }
                        })
                        
                        if (response.ok) {
                            const userData = await response.json()
                            setUser(userData)
                            localStorage.setItem('user', JSON.stringify(userData))
                        } else {
                            // Token is invalid, clear it
                            localStorage.removeItem('token')
                            localStorage.removeItem('user')
                            setToken(null)
                        }
                    } catch (err) {
                        console.error('Failed to fetch profile:', err)
                        // Keep token but try to load user from localStorage
                        const savedUser = localStorage.getItem('user')
                        if (savedUser && savedUser !== 'undefined' && savedUser !== 'null') {
                            setUser(JSON.parse(savedUser))
                        }
                    }
                } else {
                    // Try to load user from localStorage anyway
                    const savedUser = localStorage.getItem('user')
                    if (savedUser && savedUser !== 'undefined' && savedUser !== 'null') {
                        setUser(JSON.parse(savedUser))
                    }
                }
            } catch (err) {
                console.error('Error loading saved auth data:', err)
                // Clear corrupted data
                localStorage.removeItem('token')
                localStorage.removeItem('user')
            } finally {
                setLoading(false)
            }
        }

        initAuth()
    }, [])

    // Login function
    const login = async (email, password) => {
        try {
            setError(null)
            console.log('Sending login request...')

            const response = await fetch("http://127.0.0.1:5000/mechanics/login", {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            })
            
            // Check if response is ok
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                throw new Error(errorData.error || errorData.message || `Login failed: ${response.status}`)
            }

            const loginData = await response.json()
            console.log('Login response:', loginData)

            // Validate response data
            if (!loginData.token) {
                throw new Error('Invalid response from server - no token received')
            }

            // Store the token
            setToken(loginData.token)
            localStorage.setItem("token", loginData.token)

            // Fetch the user profile with the token
            try {
                const profileResponse = await fetch("http://127.0.0.1:5000/mechanics/profile", {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + loginData.token
                    }
                })

                if (profileResponse.ok) {
                    const userData = await profileResponse.json()
                    setUser(userData)
                    localStorage.setItem("user", JSON.stringify(userData))
                    console.log('Profile fetched successfully:', userData)
                } else {
                    throw new Error('Failed to fetch profile after login')
                }
            } catch (profileErr) {
                console.error('Profile fetch error:', profileErr)
                throw new Error('Login succeeded but failed to fetch profile')
            }
            
            return { success: true, message: loginData.message }
        } catch (err) {
            console.error('Login error:', err)
            setError(err.message)
            return { success: false, error: err.message }
        }
    }

    const registerUser = async (registerData) => {
        try {
            setError(null)
            console.log('Sending registration request...')

            const response = await fetch("http://127.0.0.1:5000/mechanics", {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(registerData)
            })
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                // Handle validation errors from marshmallow
                if (errorData.email || errorData.password || errorData.first_name) {
                    const errorMsg = Object.entries(errorData)
                        .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
                        .join('; ')
                    throw new Error(errorMsg)
                }
                throw new Error(errorData.error || errorData.message || `Registration failed: ${response.status}`)
            }

            const responseData = await response.json()
            console.log('Registration successful:', responseData)
            
            return { success: true, data: responseData, message: 'Registration successful! Please login.' }
        } catch (err) {
            console.error('Registration error:', err)
            setError(err.message)
            return { success: false, error: err.message }
        }
    }

    const updateUser = async (updateData) => {
        try {
            setError(null)
            
            if (!token) {
                throw new Error('No authentication token found. Please login.')
            }

            console.log('Sending update request...')

            const response = await fetch("http://127.0.0.1:5000/mechanics", {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify(updateData)
            })
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                throw new Error(errorData.error || errorData.message || `Update failed: ${response.status}`)
            }

            const updatedUserData = await response.json()
            console.log('Update successful:', updatedUserData)
            
            setUser(updatedUserData)
            localStorage.setItem('user', JSON.stringify(updatedUserData))
            
            return { success: true, data: updatedUserData, message: 'Profile updated successfully!' }
        } catch (err) {
            console.error('Update error:', err)
            setError(err.message)
            return { success: false, error: err.message }
        }
    }

    const logout = () => {
        setToken(null)
        setUser(null)
        setError(null)
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        console.log('User logged out')
    }

    const deleteUser = async () => {
        try {
            setError(null)
            
            if (!token) {
                throw new Error('No authentication token found. Please login.')
            }

            console.log('Sending delete request...')

            const response = await fetch("http://127.0.0.1:5000/mechanics", {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                }
            })
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                throw new Error(errorData.error || errorData.message || `Delete failed: ${response.status}`)
            }

            const responseData = await response.json()
            console.log('Account deleted:', responseData)
            
            logout()
            return { success: true, message: responseData.message || 'Account deleted successfully' }
        } catch (err) {
            console.error('Delete error:', err)
            setError(err.message)
            return { success: false, error: err.message }
        }
    }

    const value = {
        token,
        user,
        loading,
        error,
        login,
        logout,
        registerUser,
        updateUser,
        deleteUser,
        isAuthenticated: !!token && !!user
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}