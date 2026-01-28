import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './TicketCard.css'

const TicketCard = ({ ticket, onDelete, onStatusUpdate, userRole }) => {
    const navigate = useNavigate()
    const [showActions, setShowActions] = useState(false)

    const getStatusColor = (status) => {
        switch(status.toLowerCase()) {
            case 'open': return '#4CAF50' // Green
            case 'in_progress': return '#2196F3' // Blue
            case 'pending_parts': return '#FF9800' // Orange
            case 'completed': return '#9C27B0' // Purple
            case 'cancelled': return '#F44336' // Red
            default: return '#757575' // Gray
        }
    }

    const getPriorityColor = (priority) => {
        switch(priority?.toLowerCase()) {
            case 'low': return '#4CAF50'
            case 'medium': return '#FF9800'
            case 'high': return '#F44336'
            case 'urgent': return '#9C27B0'
            default: return '#757575'
        }
    }

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A'
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
    }

    const formatCurrency = (amount) => {
        if (!amount) return '$0.00'
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount)
    }

    const handleDelete = () => {
        if (window.confirm(`Are you sure you want to delete Ticket #${ticket.id}?`)) {
            onDelete(ticket.id)
        }
    }

    return (
        <div className="ticket-card">
            <div className="ticket-header">
                <div className="ticket-id">
                    <h3>Ticket #{ticket.id}</h3>
                    <span className="ticket-date">{formatDate(ticket.created_at)}</span>
                </div>
                
                <div className="ticket-status-badges">
                    <span 
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(ticket.status) }}
                    >
                        {ticket.status.replace('_', ' ').toUpperCase()}
                    </span>
                    
                    {ticket.priority && (
                        <span 
                            className="priority-badge"
                            style={{ backgroundColor: getPriorityColor(ticket.priority) }}
                        >
                            {ticket.priority.toUpperCase()}
                        </span>
                    )}
                </div>
            </div>
            
            <div className="ticket-content">
                <div className="vehicle-info">
                    <div className="vehicle-details">
                        <h4>{ticket.vehicle_make} {ticket.vehicle_model}</h4>
                        <p className="vehicle-year">{ticket.vehicle_year}</p>
                        {ticket.license_plate && (
                            <p className="license-plate">Plate: {ticket.license_plate}</p>
                        )}
                    </div>
                </div>
                
                <div className="customer-info">
                    <p className="customer-name">
                        <strong>Customer:</strong> {ticket.customer_name}
                    </p>
                    <p className="customer-contact">
                        {ticket.customer_phone}
                        {ticket.customer_email && ` • ${ticket.customer_email}`}
                    </p>
                </div>
                
                <div className="issue-info">
                    <p className="issue-description">
                        <strong>Issue:</strong> {ticket.issue_description}
                    </p>
                </div>
                
                <div className="ticket-details-grid">
                    {ticket.mechanic && (
                        <div className="detail-item">
                            <label>Mechanic:</label>
                            <span>{ticket.mechanic.first_name} {ticket.mechanic.last_name}</span>
                        </div>
                    )}
                    
                    {ticket.estimated_hours && (
                        <div className="detail-item">
                            <label>Est. Hours:</label>
                            <span>{ticket.estimated_hours}h</span>
                        </div>
                    )}
                    
                    {ticket.actual_hours && (
                        <div className="detail-item">
                            <label>Actual Hours:</label>
                            <span>{ticket.actual_hours}h</span>
                        </div>
                    )}
                    
                    {ticket.total_cost && (
                        <div className="detail-item">
                            <label>Total Cost:</label>
                            <span className="total-cost">{formatCurrency(ticket.total_cost)}</span>
                        </div>
                    )}
                    
                    {ticket.completed_at && (
                        <div className="detail-item">
                            <label>Completed:</label>
                            <span>{formatDate(ticket.completed_at)}</span>
                        </div>
                    )}
                </div>
                
                {ticket.mechanic_notes && (
                    <div className="mechanic-notes">
                        <strong>Mechanic Notes:</strong>
                        <p>{ticket.mechanic_notes}</p>
                    </div>
                )}
            </div>
            
            <div className="ticket-actions">
                <button 
                    className="btn-view"
                    onClick={() => navigate(`/tickets/${ticket.id}`)}
                >
                    View Details
                </button>
                
                {userRole === 'admin' || userRole === 'manager' ? (
                    <>
                        <button 
                            className="btn-edit"
                            onClick={() => navigate(`/tickets/${ticket.id}/edit`)}
                        >
                            Edit
                        </button>
                        <button 
                            className="btn-delete"
                            onClick={handleDelete}
                        >
                            Delete
                        </button>
                    </>
                ) : (
                    <button 
                        className="btn-update"
                        onClick={() => setShowActions(!showActions)}
                    >
                        Update Status
                    </button>
                )}
            </div>
            
            {showActions && (
                <div className="status-actions">
                    {['open', 'in_progress', 'pending_parts', 'completed', 'cancelled'].map(status => (
                        <button
                            key={status}
                            className="status-action-btn"
                            style={{ backgroundColor: getStatusColor(status) }}
                            onClick={() => {
                                onStatusUpdate(ticket.id, status)
                                setShowActions(false)
                            }}
                        >
                            Mark as {status.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

export default TicketCard