import React, { useEffect, useState } from 'react'
import { useMechanic } from '../contexts/MechanicContext.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'
import { useTheme } from '../contexts/ThemeContext.jsx'
import { useNavigate } from 'react-router-dom'
import TicketCard from '../components/TicketCard/TicketCard.jsx'
import './Tickets.css'

const Tickets = () => {
    const { tickets, loading, error, deleteTicket, fetchMyTickets, fetchAllTickets } = useMechanic()
    const { user } = useAuth()
    const { isDarkMode } = useTheme()
    const navigate = useNavigate()
    const [statusFilter, setStatusFilter] = useState('all')

    useEffect(() => {
        if (user) {
            if (user.role === 'admin') {
                fetchAllTickets()
            } else {
                fetchMyTickets()
            }
        }
    }, [user, fetchAllTickets, fetchMyTickets])

    const handleDelete = async (ticketId) => {
        if (window.confirm('Are you sure you want to delete this ticket?')) {
            const result = await deleteTicket(ticketId)
            if (result.success) {
                alert('Ticket deleted successfully!')
            }
        }
    }

    const handleStatusUpdate = async (ticketId, newStatus) => {
        // You'll need to implement this with your updateTicketStatus function
        console.log(`Update ticket ${ticketId} to ${newStatus}`)
    }

    const filteredTickets = statusFilter === 'all' 
        ? tickets 
        : tickets.filter(ticket => ticket.status === statusFilter)

    const statusCounts = {
        all: tickets.length,
        open: tickets.filter(t => t.status === 'open').length,
        in_progress: tickets.filter(t => t.status === 'in_progress').length,
        completed: tickets.filter(t => t.status === 'completed').length,
        cancelled: tickets.filter(t => t.status === 'cancelled').length
    }

    if (loading) {
        return (
            <div className={`loading-container ${isDarkMode ? 'dark-mode' : ''}`}>
                <div className="loading-spinner"></div>
                <p>Loading tickets...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className={`error-container ${isDarkMode ? 'dark-mode' : ''}`}>
                <h2>Error Loading Tickets</h2>
                <p>{error}</p>
                <button onClick={() => window.location.reload()}>Retry</button>
            </div>
        )
    }

    return (
        <div className={isDarkMode ? 'dark-mode tickets-page' : 'tickets-page'}>
            <div className="tickets-container">
                <div className="tickets-header">
                    <h1>{user?.role === 'admin' ? 'All Tickets' : 'My Tickets'}</h1>
                    <div className="header-actions">
                        <button 
                            className="btn-create-ticket"
                            onClick={() => navigate('/tickets/create')}
                        >
                            + Create New Ticket
                        </button>
                    </div>
                </div>

                {/* Status Filter Tabs */}
                <div className="status-filter">
                    {['all', 'open', 'in_progress', 'completed', 'cancelled'].map(status => (
                        <button
                            key={status}
                            className={`status-tab ${statusFilter === status ? 'active' : ''}`}
                            onClick={() => setStatusFilter(status)}
                        >
                            {status.replace('_', ' ').toUpperCase()}
                            <span className="status-count">({statusCounts[status]})</span>
                        </button>
                    ))}
                </div>

                {/* Tickets Grid */}
                {filteredTickets.length === 0 ? (
                    <div className="no-tickets">
                        <p>No tickets found for this status. Create your first ticket!</p>
                        <button 
                            className="btn-create-first"
                            onClick={() => navigate('/tickets/create')}
                        >
                            Create First Ticket
                        </button>
                    </div>
                ) : (
                    <div className="tickets-grid">
                        {filteredTickets.map(ticket => (
                            <TicketCard 
                                key={ticket.id} 
                                ticket={ticket} 
                                onDelete={handleDelete}
                                onStatusUpdate={handleStatusUpdate}
                                userRole={user?.role}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default Tickets