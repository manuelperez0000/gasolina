import { AiFillDashboard } from 'react-icons/ai'
import type { Usuario } from '../types'

import { NavLink } from "react-router-dom"
import { RiAccountBoxLine, RiHistoryFill } from 'react-icons/ri'
import { IoPeople } from 'react-icons/io5'
import { FaCar, FaSignOutAlt } from 'react-icons/fa'

interface NavbarProps {
  user: Usuario
  onLogout: () => void
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  return (
    <nav className="navbar navbar-dark fixed-top shadow-sm" style={{ backgroundColor: '#30474e' }}>
      <div className="container d-flex align-items-center">
        <span className="navbar-brand mb-0">PDV</span>

        <div className="ms-auto d-flex gap-2 align-items-center">
          {(user.rol === 'admin' || user.rol === 'registrador') && (
            <NavLink
              to="/registro"
              className={({ isActive }) => `nav-link-custom text-light ${isActive ? 'active' : ''}`}
            >
              <AiFillDashboard /> <div className="d-none d-md-inline">Registro</div>
            </NavLink>
          )}
          {user.rol === 'admin' && (
            <>
              <NavLink
                to="/historial"
                className={({ isActive }) => `nav-link-custom text-light ${isActive ? 'active' : ''}`}
              >
                <RiHistoryFill /> <div className="d-none d-md-inline">Historial</div>
              </NavLink>
              <NavLink
                to="/usuarios"
                className={({ isActive }) => `nav-link-custom text-light ${isActive ? 'active' : ''}`}
              >
                <IoPeople /> <div className="d-none d-md-inline">Personal</div>
              </NavLink>
            </>
          )}
          {(user.rol === 'admin' || user.rol === 'cajero') && (
            <NavLink
              to="/cajero"
              className={({ isActive }) => `nav-link-custom text-light ${isActive ? 'active' : ''}`}
            >
              <RiAccountBoxLine /> <div className="d-none d-md-inline">Caja</div>
            </NavLink>
          )}
          {user.rol === 'admin' && (
            <NavLink
              to="/senso"
              className={({ isActive }) => `nav-link-custom text-light ${isActive ? 'active' : ''}`}
            >
              <FaCar /> <div className="d-none d-md-inline">Senso</div>
            </NavLink>
          )}









          <button className="btn btn-danger btn-sm" onClick={onLogout}>
            <FaSignOutAlt />
          </button>
        </div>
      </div>
    </nav>
  )
}
