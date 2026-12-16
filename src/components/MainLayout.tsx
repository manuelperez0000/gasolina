import { Outlet, useLocation, useNavigate } from "react-router-dom"
import { useEffect } from 'react'
import Navbar from "../components/Navbar"
import { useAuth } from "../hooks/useAuth"

const MainLayout = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const { user, logout, loading } = useAuth()

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login')
            return
        }

        if (!loading && user) {
            if (user.rol === 'cajero' && location.pathname !== '/cajero') {
                navigate('/cajero', { replace: true })
            } else if (user.rol === 'registrador' && location.pathname !== '/registro') {
                navigate('/registro', { replace: true })
            }
        }
    }, [loading, user, navigate, location.pathname])

    if (loading) return null
    if (!user) return null

    return (
        <>
            <Navbar user={user} onLogout={handleLogout} />
            <main className="pb-5" style={{ paddingTop: '4.5rem' }}>
                <Outlet />
            </main>
        </>
    )
}

export default MainLayout
