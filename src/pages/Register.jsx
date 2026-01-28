import UserForm from "../components/userForm/UserForm.jsx"
import { useAuth } from "../contexts/AuthContext.jsx"

const Register = () => {
    const { registerUser } = useAuth()

    return (
        <UserForm submitFunction={registerUser} />
    )
}

export default Register