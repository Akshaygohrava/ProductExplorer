import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

const Home = ({ products, loading, error }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState('all')

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((product) => product.category || '')))
    return ['all', ...unique.filter(Boolean).sort()]
  }, [products])

  const filteredProducts = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()
    return products.filter((product) => {
      const titleMatches = product.title.toLowerCase().includes(search)
      const categoryMatches = category === 'all' || product.category === category
      return titleMatches && categoryMatches
    })
  }, [products, searchTerm, category])

  return (
    <section className="home-page">
      <div className="page-header">
        <div>
          <h1>Browse Products</h1>
          <p>Filter by category or search by product name.</p>
        </div>
      </div>

      <div className="home-filter-row">
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search products by name..."
          aria-label="Search products"
        />
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
        >
          {categories.map((categoryOption) => (
            <option key={categoryOption} value={categoryOption}>
              {categoryOption === 'all'
                ? 'All categories'
                : categoryOption.charAt(0).toUpperCase() + categoryOption.slice(1)}
            </option>
          ))}
        </select>
        <Link to="/add-product" className="primary-button home-add-button">
          Add Product
        </Link>
      </div>

      {loading ? (
        <div className="status-message">Loading products…</div>
      ) : error ? (
        <div className="status-message error">{error}</div>
      ) : (
        <>
          {filteredProducts.length === 0 ? (
            <div className="status-message">No products match your search.</div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <Link
                  to={`/product/${product.id}`}
                  className="product-card"
                  key={product.id}
                >
                  <div className="product-card-image">
                    {product.image ? (
                      <img src={product.image} alt={product.title} />
                    ) : (
                      <div className="empty-image-box">No image</div>
                    )}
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
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}

export default Home
