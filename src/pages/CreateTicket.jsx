import React, { useState } from 'react'
import { useMechanic } from '../contexts/MechanicContext.jsx'
import { useTheme } from '../contexts/ThemeContext.jsx'
import { useNavigate } from 'react-router-dom'
import './CreateTicket.css'

const CreateTicket = () => {
    const [formData, setFormData] = useState({
        vehicle_make: '',
        vehicle_model: '',
        vehicle_year: '',
        vin: '',
        license_plate: '',
        issue_description: '',
        customer_name: '',
        customer_phone: '',
        customer_email: '',
        estimated_hours: '',
        priority: 'medium'
    })

    const [errors, setErrors] = useState({})
    const [submitting, setSubmitting] = useState(false)
    
    const { createTicket } = useMechanic()
    const { isDarkMode } = useTheme()
    const navigate = useNavigate()

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }

    const validateForm = () => {
        const newErrors = {}
        
        if (!formData.vehicle_make.trim()) newErrors.vehicle_make = 'Vehicle make is required'
        if (!formData.vehicle_model.trim()) newErrors.vehicle_model = 'Vehicle model is required'
        if (!formData.vehicle_year) newErrors.vehicle_year = 'Vehicle year is required'
        if (!formData.issue_description.trim()) newErrors.issue_description = 'Issue description is required'
        if (!formData.customer_name.trim()) newErrors.customer_name = 'Customer name is required'
        if (!formData.customer_phone.trim()) newErrors.customer_phone = 'Customer phone is required'
        
        return newErrors
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        const validationErrors = validateForm()
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors)
            return
        }

        setSubmitting(true)
        
        try {
            const result = await createTicket(formData)
            
            if (result.success) {
                alert('Ticket created successfully!')
                navigate('/tickets')
            } else {
                alert(`Error creating ticket: ${result.error}`)
            }
        } catch (error) {
            alert('Unexpected error creating ticket')
            console.error(error)
        } finally {
            setSubmitting(false)
        }
    }

    const currentYear = new Date().getFullYear()
    const years = Array.from({ length: 30 }, (_, i) => currentYear - i)

    const priorities = [
        { value: 'low', label: 'Low', color: '#4CAF50' },
        { value: 'medium', label: 'Medium', color: '#FF9800' },
        { value: 'high', label: 'High', color: '#F44336' },
        { value: 'urgent', label: 'Urgent', color: '#9C27B0' }
    ]

    return (
        <div className={isDarkMode ? 'dark-mode create-ticket-page' : 'create-ticket-page'}>
            <div className="create-ticket-container">
                <h1>Create New Repair Ticket</h1>
                
                <form onSubmit={handleSubmit} className="ticket-form">
                    <div className="form-section">
                        <h2>Vehicle Information</h2>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Make *</label>
                                <input
                                    type="text"
                                    name="vehicle_make"
                                    value={formData.vehicle_make}
                                    onChange={handleChange}
                                    className={errors.vehicle_make ? 'error' : ''}
                                    placeholder="Toyota, Ford, etc."
                                />
                                {errors.vehicle_make && <span className="error-message">{errors.vehicle_make}</span>}
                            </div>
                            <div className="form-group">
                                <label>Model *</label>
                                <input
                                    type="text"
                                    name="vehicle_model"
                                    value={formData.vehicle_model}
                                    onChange={handleChange}
                                    className={errors.vehicle_model ? 'error' : ''}
                                    placeholder="Camry, F-150, etc."
                                />
                                {errors.vehicle_model && <span className="error-message">{errors.vehicle_model}</span>}
                            </div>
                        </div>
                        
                        <div className="form-row">
                            <div className="form-group">
                                <label>Year *</label>
                                <select
                                    name="vehicle_year"
                                    value={formData.vehicle_year}
                                    onChange={handleChange}
                                    className={errors.vehicle_year ? 'error' : ''}
                                >
                                    <option value="">Select Year</option>
                                    {years.map(year => (
                                        <option key={year} value={year}>{year}</option>
                                    ))}
                                </select>
                                {errors.vehicle_year && <span className="error-message">{errors.vehicle_year}</span>}
                            </div>
                            <div className="form-group">
                                <label>Priority</label>
                                <select
                                    name="priority"
                                    value={formData.priority}
                                    onChange={handleChange}
                                >
                                    {priorities.map(priority => (
                                        <option key={priority.value} value={priority.value}>
                                            {priority.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        
                        <div className="form-row">
                            <div className="form-group">
                                <label>VIN (Optional)</label>
                                <input
                                    type="text"
                                    name="vin"
                                    value={formData.vin}
                                    onChange={handleChange}
                                    placeholder="Vehicle Identification Number"
                                />
                            </div>
                            <div className="form-group">
                                <label>License Plate (Optional)</label>
                                <input
                                    type="text"
                                    name="license_plate"
                                    value={formData.license_plate}
                                    onChange={handleChange}
                                    placeholder="ABC123"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h2>Issue Details</h2>
                        <div className="form-group">
                            <label>Description *</label>
                            <textarea
                                name="issue_description"
                                value={formData.issue_description}
                                onChange={handleChange}
                                className={errors.issue_description ? 'error' : ''}
                                rows="5"
                                placeholder="Describe the issue in detail. Include symptoms, when they started, and any previous repairs..."
                            />
                            {errors.issue_description && <span className="error-message">{errors.issue_description}</span>}
                        </div>
                        
                        <div className="form-group">
                            <label>Estimated Hours (Optional)</label>
                            <input
                                type="number"
                                name="estimated_hours"
                                value={formData.estimated_hours}
                                onChange={handleChange}
                                min="0.5"
                                step="0.5"
                                placeholder="e.g., 2.5"
                            />
                        </div>
                    </div>

                    <div className="form-section">
                        <h2>Customer Information</h2>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Name *</label>
                                <input
                                    type="text"
                                    name="customer_name"
                                    value={formData.customer_name}
                                    onChange={handleChange}
                                    className={errors.customer_name ? 'error' : ''}
                                    placeholder="John Doe"
                                />
                                {errors.customer_name && <span className="error-message">{errors.customer_name}</span>}
                            </div>
                            <div className="form-group">
                                <label>Phone *</label>
                                <input
                                    type="tel"
                                    name="customer_phone"
                                    value={formData.customer_phone}
                                    onChange={handleChange}
                                    className={errors.customer_phone ? 'error' : ''}
                                    placeholder="(123) 456-7890"
                                />
                                {errors.customer_phone && <span className="error-message">{errors.customer_phone}</span>}
                            </div>
                        </div>
                        
                        <div className="form-group">
                            <label>Email (Optional)</label>
                            <input
                                type="email"
                                name="customer_email"
                                value={formData.customer_email}
                                onChange={handleChange}
                                placeholder="customer@example.com"
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button 
                            type="button" 
                            className="btn-cancel"
                            onClick={() => navigate('/tickets')}
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="btn-submit"
                            disabled={submitting}
                        >
                            {submitting ? 'Creating...' : 'Create Ticket'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default CreateTicket