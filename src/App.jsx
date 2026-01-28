import { BrowserRouter, Routes, Route } from "react-router-dom"
import Home from "./pages/Home.jsx"
import Login from "./pages/Login.jsx"
import Profile from "./pages/Profile.jsx"
import Navbar from "./components/navbar/Navbar.jsx"
import Register from "./pages/Register.jsx"
import UpdateProfile from "./pages/UpdateProfile.jsx"
import { useTheme } from "./contexts/ThemeContext.jsx"
import Tickets from "./pages/Tickets.jsx"
import CreateTicket from "./pages/CreateTicket.jsx"

function App() {
  const {isDarkMode} = useTheme()

  return (
    <div style={{height: '100vh',backgroundColor:isDarkMode ? "#1f2c38ff" : "#cbcfd0ff"}}>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile/update" element={<UpdateProfile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
          {/* NEW MECHANIC ROUTES */}
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/tickets/create" element={<CreateTicket />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App