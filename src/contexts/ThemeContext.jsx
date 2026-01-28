import React, { createContext, useContext, useState, useEffect } from "react"

// Create the context
const ThemeContext = createContext()

// Create custom hook to consume our context
export const useTheme = () => {
    const context = useContext(ThemeContext)
    return context
}

// Create our context provider
export const ThemeProvider = ({ children }) => {
    // Initialize our dark and light toggle
    const [isDarkMode, setIsDarkMode] = useState(() => {
        const saved = localStorage.getItem("theme") // we will store our theme in localStorage
        return saved === 'dark' // will return true or false depending on whether we got 'dark' or 'light' from localStorage
    })

    // Save our theme whenever it changes
    useEffect(() => {
        localStorage.setItem("theme", isDarkMode ? 'dark' : "light")
    }, [isDarkMode]) // sets our local storage on mount and whenever our DarkMode (theme) changes

    // Function to toggle our theme
    const toggleTheme = () => {
        setIsDarkMode(prev => !prev)
    }

    // Value object contains the data that we will be making available across our entire application
    const value = {
        isDarkMode,
        toggleTheme
    }

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    )
}