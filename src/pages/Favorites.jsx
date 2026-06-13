import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const FAVORITES_KEY = 'productExplorerFavorites'

const getFavorites = () => {
  try {
    const stored = localStorage.getItem(FAVORITES_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

const Favorites = () => {
  const [favorites, setFavorites] = useState([])

  useEffect(() => {
    setFavorites(getFavorites())
  }, [])

  const handleRemove = (id) => {
    const updated = favorites.filter((item) => item.id !== id)
    setFavorites(updated)
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated))
  }

  return (
    <section className="favorites-page">
      <div className="page-header">
        <div>
          <h1>Favorites</h1>
          <p>Saved products appear here so you can view them anytime.</p>
        </div>
      </div>

      {favorites.length === 0 ? (
        <div className="status-message">No favorite products yet.</div>
      ) : (
        <div className="favorites-grid">
          {favorites.map((product) => (
            <div className="product-card favorite-card" key={product.id}>
              <Link
                to={`/product/${product.id}`}
                className="favorite-link"
              >
                <div className="product-card-image">
                  <img src={product.image} alt={product.title} />
                </div>
                <div className="product-card-body">
                  <h2 className="product-card-title">{product.title}</h2>
                  <p className="product-card-price">
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: 'USD',
                    }).format(product.price)}
                  </p>
                </div>
              </Link>
              <button
                type="button"
                className="remove-favorite-button"
                onClick={() => handleRemove(product.id)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default Favorites
