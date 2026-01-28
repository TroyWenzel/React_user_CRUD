import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext.jsx'

const MechanicContext = createContext()

export const useMechanic = () => {
    const context = useContext(MechanicContext)
    if (!context) {
        throw new Error('useMechanic must be used within a MechanicProvider')
    }
    return context
}

export const MechanicProvider = ({ children }) => {
    const [tickets, setTickets] = useState([])
    const [allMechanics, setAllMechanics] = useState([])
    const [availableMechanics, setAvailableMechanics] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const { token, user } = useAuth()

    // Fetch all mechanics (for admin/display purposes)
    const fetchAllMechanics = useCallback(async () => {
        if (!token) return []
        
        try {
            setLoading(true)
            const response = await fetch("http://127.0.0.1:5000/mechanics", {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            
            if (!response.ok) {
                throw new Error(`Failed to fetch mechanics: ${response.status}`)
            }
            
            const data = await response.json()
            setAllMechanics(data)
            return data
        } catch (error) {
            console.error('Error fetching mechanics:', error)
            setError(error.message)
            return []
        } finally {
            setLoading(false)
        }
    }, [token])

    // Fetch available mechanics - fallback to all mechanics since endpoint doesn't exist
    const fetchAvailableMechanics = useCallback(async () => {
        try {
            const all = await fetchAllMechanics()
            setAvailableMechanics(all)
            return all
        } catch (error) {
            console.error('Error fetching available mechanics:', error)
            return []
        }
    }, [fetchAllMechanics])

    // Fetch tickets for current mechanic - CORRECT ENDPOINT
    const fetchMyTickets = useCallback(async () => {
        if (!token) return []
        
        try {
            setLoading(true)
            const response = await fetch("http://127.0.0.1:5000/mechanics/my-tickets", {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            
            if (!response.ok) {
                throw new Error(`Failed to fetch tickets: ${response.status}`)
            }
            
            const data = await response.json()
            setTickets(data)
            return data
        } catch (error) {
            console.error('Error fetching my tickets:', error)
            setError(error.message)
            return []
        } finally {
            setLoading(false)
        }
    }, [token])

    // Fetch all tickets (from /tickets endpoint) - REQUIRES AUTH
    const fetchAllTickets = useCallback(async () => {
        if (!token) return []
        
        try {
            setLoading(true)
            const response = await fetch("http://127.0.0.1:5000/tickets", {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            
            if (response.ok) {
                const data = await response.json()
                setTickets(data)
                return data
            } else {
                throw new Error(`Failed to fetch all tickets: ${response.status}`)
            }
        } catch (error) {
            console.error('Error fetching all tickets:', error)
            setError(error.message)
            return []
        } finally {
            setLoading(false)
        }
    }, [token])

    // Create a new ticket - MATCHES BACKEND
    const createTicket = async (ticketData) => {
        if (!token) {
            return { success: false, error: 'Not authenticated' }
        }
        
        try {
            setLoading(true)
            
            // Backend expects: customer_id, service_desc, VIN, service_date, price
            const response = await fetch("http://127.0.0.1:5000/tickets", {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(ticketData)
            })
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                throw new Error(errorData.error || `Failed to create ticket: ${response.status}`)
            }
            
            const newTicket = await response.json()
            setTickets(prev => [...prev, newTicket])
            return { success: true, ticket: newTicket }
        } catch (error) {
            console.error('Error creating ticket:', error)
            setError(error.message)
            return { success: false, error: error.message }
        } finally {
            setLoading(false)
        }
    }

    // Update a ticket - MATCHES BACKEND
    const updateTicket = async (ticketId, ticketData) => {
        if (!token) {
            return { success: false, error: 'Not authenticated' }
        }
        
        try {
            setLoading(true)
            const response = await fetch(`http://127.0.0.1:5000/tickets/${ticketId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(ticketData)
            })
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                throw new Error(errorData.error || `Failed to update ticket: ${response.status}`)
            }
            
            const updatedTicket = await response.json()
            setTickets(prev => prev.map(ticket => 
                ticket.id === ticketId ? updatedTicket : ticket
            ))
            return { success: true, ticket: updatedTicket }
        } catch (error) {
            console.error('Error updating ticket:', error)
            setError(error.message)
            return { success: false, error: error.message }
        } finally {
            setLoading(false)
        }
    }

    // Delete a ticket - MATCHES BACKEND
    const deleteTicket = async (ticketId) => {
        if (!token) {
            return { success: false, error: 'Not authenticated' }
        }
        
        try {
            setLoading(true)
            const response = await fetch(`http://127.0.0.1:5000/tickets/${ticketId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                throw new Error(errorData.error || `Failed to delete ticket: ${response.status}`)
            }
            
            setTickets(prev => prev.filter(ticket => ticket.id !== ticketId))
            return { success: true }
        } catch (error) {
            console.error('Error deleting ticket:', error)
            setError(error.message)
            return { success: false, error: error.message }
        } finally {
            setLoading(false)
        }
    }

    // Assign mechanic to ticket - FIXED TO MATCH BACKEND ROUTE
    // Backend uses: POST /tickets/:ticket_id/mechanics/:mechanic_id
    const assignMechanicToTicket = async (ticketId, mechanicId) => {
        if (!token) {
            return { success: false, error: 'Not authenticated' }
        }
        
        try {
            const response = await fetch(`http://127.0.0.1:5000/tickets/${ticketId}/mechanics/${mechanicId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            
            if (response.ok) {
                const result = await response.json()
                // Refresh tickets to get updated data
                await fetchMyTickets()
                return { success: true, message: result.message }
            }
            
            const errorData = await response.json().catch(() => ({}))
            return { success: false, error: errorData.error || 'Failed to assign mechanic' }
        } catch (error) {
            console.error('Error assigning mechanic:', error)
            return { success: false, error: error.message }
        }
    }

    // Update ticket status - NOTE: This endpoint doesn't exist in your backend
    // You may need to use updateTicket instead or add this route to backend
    const updateTicketStatus = async (ticketId, status) => {
        if (!token) {
            return { success: false, error: 'Not authenticated' }
        }
        
        // Since /tickets/:id/status doesn't exist, use the regular update endpoint
        return await updateTicket(ticketId, { status })
    }

    // Fetch tickets by status - uses query parameter
    const fetchTicketsByStatus = async (status) => {
        if (!token) return []
        
        try {
            const response = await fetch(`http://127.0.0.1:5000/tickets?status=${status}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            
            if (response.ok) {
                const data = await response.json()
                return data
            }
            return []
        } catch (error) {
            console.error('Error fetching tickets by status:', error)
            return []
        }
    }

    // Get parts for a ticket - MATCHES BACKEND
    const getTicketParts = async (ticketId) => {
        if (!token) return []
        
        try {
            const response = await fetch(`http://127.0.0.1:5000/tickets/${ticketId}/parts`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            
            if (response.ok) {
                const data = await response.json()
                return data
            }
            return []
        } catch (error) {
            console.error('Error fetching ticket parts:', error)
            return []
        }
    }

    // Add part to ticket - MATCHES BACKEND
    const addPartToTicket = async (ticketId, partId) => {
        if (!token) {
            return { success: false, error: 'Not authenticated' }
        }
        
        try {
            const response = await fetch(`http://127.0.0.1:5000/tickets/${ticketId}/parts/${partId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            
            if (response.ok) {
                const result = await response.json()
                return { success: true, message: result.message }
            }
            
            const errorData = await response.json().catch(() => ({}))
            return { success: false, error: errorData.error || 'Failed to add part' }
        } catch (error) {
            console.error('Error adding part to ticket:', error)
            return { success: false, error: error.message }
        }
    }

    // Remove part from ticket - MATCHES BACKEND
    const removePartFromTicket = async (ticketId, partId) => {
        if (!token) {
            return { success: false, error: 'Not authenticated' }
        }
        
        try {
            const response = await fetch(`http://127.0.0.1:5000/tickets/${ticketId}/parts/${partId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            
            if (response.ok) {
                const result = await response.json()
                return { success: true, message: result.message }
            }
            
            const errorData = await response.json().catch(() => ({}))
            return { success: false, error: errorData.error || 'Failed to remove part' }
        } catch (error) {
            console.error('Error removing part from ticket:', error)
            return { success: false, error: error.message }
        }
    }

    // Clear error
    const clearError = () => {
        setError(null)
    }

    // Don't auto-fetch on mount - let components fetch when ready
    useEffect(() => {
        if (token && user) {
            console.log('User logged in, ready to fetch data')
        }
    }, [token, user])

    const value = {
        tickets,
        allMechanics,
        availableMechanics,
        loading,
        error,
        fetchAllMechanics,
        fetchAvailableMechanics,
        fetchMyTickets,
        fetchAllTickets,
        createTicket,
        updateTicket,
        deleteTicket,
        assignMechanicToTicket,
        updateTicketStatus,
        fetchTicketsByStatus,
        getTicketParts,
        addPartToTicket,
        removePartFromTicket,
        clearError,
        setTickets
    }

    return (
        <MechanicContext.Provider value={value}>
            {children}
        </MechanicContext.Provider>
    )
}