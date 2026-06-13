import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

const NavBar = () => {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const navigate = useNavigate()

  const handleSubmit = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    params.set('category', category)
    navigate(`/search?${params.toString()}`)
  }

  const linkClass = ({ isActive }) =>
    isActive ? 'nav-link active' : 'nav-link'

  return (
    <header className="navbar">
      <div className="navbar-left">
        <div className="brand">
          <span className="logo">Product Explorer</span>
        </div>
        <nav className="nav-links">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/favorites" className={linkClass}>
            Favorites
          </NavLink>
          <NavLink to="/add-product" className={linkClass}>
            Add Product
          </NavLink>
        </nav>
      </div>

    </header>
  )
}

export default NavBar
