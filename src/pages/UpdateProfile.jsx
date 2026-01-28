import React from 'react'
import UserForm from '../components/userForm/UserForm.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'

const UpdateProfile = () => {

    const {updateUser} = useAuth()

    return (
        <UserForm submitFunction={updateUser} isRegister={false}/>
    )
}

export default UpdateProfile