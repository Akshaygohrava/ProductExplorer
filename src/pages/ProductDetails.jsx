import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const FAVORITES_KEY = 'productExplorerFavorites'

const getFavorites = () => {
  try {
    const stored = localStorage.getItem(FAVORITES_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

const saveFavorites = (favorites) => {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
  } catch {
    // ignore write errors
  }
}

const API_URL = 'https://fakestoreapi.com/products'

const ProductDetails = ({ products = [], onUpdate, onDelete }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [added, setAdded] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [formValues, setFormValues] = useState({ title: '', price: '', description: '', category: '', image: '' })

  useEffect(() => {
    if (!id) return

    const favorites = getFavorites()
    setAdded(favorites.some((item) => item.id === Number(id)))

    // Try to find the product in parent state first
    const found = products.find((p) => String(p.id) === String(id))
    if (found) {
      setProduct(found)
      setLoading(false)
      return
    }

    // Fallback to fetch from API
    setLoading(true)
    fetch(`${API_URL}/${id}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Product not found')
        }
        return response.json()
      })
      .then((data) => {
        setProduct(data)
      })
      .catch((err) => {
        setError(err.message || 'Unable to load product')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [id, products])

  useEffect(() => {
    if (product) {
      setFormValues({
        title: product.title || '',
        price: product.price?.toString() || '',
        description: product.description || '',
        category: product.category || '',
        image: product.image || '',
      })
    }
  }, [product])

  const handleAddToFavorites = () => {
    if (!product) return

    const favorites = getFavorites()
    const already = favorites.some((item) => item.id === product.id)
    const updatedFavorites = already ? favorites : [...favorites, product]
    saveFavorites(updatedFavorites)
    setAdded(true)
    navigate('/favorites')
  }

  const startEdit = () => setEditMode(true)

  const cancelEdit = () => {
    setEditMode(false)
    if (product) {
      setFormValues({
        title: product.title || '',
        price: product.price?.toString() || '',
        description: product.description || '',
        category: product.category || '',
        image: product.image || '',
      })
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormValues((s) => ({ ...s, [name]: value }))
  }

  const handleSave = async () => {
    if (!product) return
    const payload = {
      title: formValues.title,
      price: Number(formValues.price) || 0,
      description: formValues.description,
      category: formValues.category || 'other',
      image: formValues.image.trim() || undefined,
    }

    try {
      // try API update, but fall back to local update if API fails
      const resp = await axios.put(`${API_URL}/${product.id}`, payload)
      const updated = resp.data || { ...product, ...payload }
      setProduct(updated)
      onUpdate && onUpdate(updated)
      setEditMode(false)
    } catch (err) {
      const updated = { ...product, ...payload }
      onUpdate && onUpdate(updated)
      setProduct(updated)
      setEditMode(false)
    }
  }

  const handleDelete = async () => {
    if (!product) return
    if (!window.confirm('Delete this product?')) return
    try {
      await axios.delete(`${API_URL}/${product.id}`)
      onDelete && onDelete(product.id)
      navigate('/')
    } catch (err) {
      // fallback to local delete
      onDelete && onDelete(product.id)
      navigate('/')
    }
  }

  if (loading) {
    return <div className="status-message">Loading product…</div>
  }

  if (error) {
    return <div className="status-message error">{error}</div>
  }

  return (
    <section className="product-detail-page">
      <div className="product-detail-card">
        <div className="detail-image">
          {product.image ? (
            <img src={product.image} alt={product.title} />
          ) : (
            <div className="empty-image-box">No image</div>
          )}
        </div>
        <div className="detail-body">
          <Link to="/" className="detail-back-link detail-back-top">
            ← Back to products
          </Link>
          <div className="detail-meta">
            <span className="detail-category">{product.category}</span>
            <span className="detail-price">
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
              }).format(product.price)}
            </span>
          </div>
          {editMode ? (
            <div className="product-edit-form">
              <label>
                Title
                <input name="title" value={formValues.title} onChange={handleChange} />
              </label>
              <label>
                Price
                <input name="price" type="number" step="0.01" value={formValues.price} onChange={handleChange} />
              </label>
              <label>
                Category
                <input name="category" value={formValues.category} onChange={handleChange} />
              </label>
              <label>
                Image URL
                <input name="image" value={formValues.image} onChange={handleChange} placeholder="https://..." />
              </label>
              <label>
                Description
                <textarea name="description" rows={4} value={formValues.description} onChange={handleChange} />
              </label>
              <div className="form-actions">
                <button type="button" className="primary-button" onClick={handleSave}>
                  Save
                </button>
                <button type="button" className="secondary-button" onClick={cancelEdit}>
                  Cancel
                </button>
                <button type="button" className="danger-button" onClick={handleDelete}>
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1>{product.title}</h1>
              <p>{product.description}</p>
              <div className="detail-action-row">
                <button
                  type="button"
                  className="buy-button"
                  onClick={() => window.alert('Buy flow is not implemented yet.')}
                >
                  Buy Now
                </button>
                <button
                  type="button"
                  className="favorites-button"
                  onClick={handleAddToFavorites}
                >
                  {added ? 'View Favorites' : 'Add to Favorites'}
                </button>
                <button type="button" className="secondary-button" onClick={startEdit}>
                  Edit
                </button>
                <button type="button" className="danger-button" onClick={handleDelete}>
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

export default ProductDetails
