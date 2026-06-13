import { useMemo, useState } from 'react'
import axios from 'axios'

const API_URL = 'https://fakestoreapi.com/products'

const ProductManager = ({ products = [], onCreate, onUpdate, onDelete, showProductList = true }) => {
  const [formValues, setFormValues] = useState({
    title: '',
    price: '',
    description: '',
    category: '',
    image: '',
  })
  const [selectedProductId, setSelectedProductId] = useState(null)
  const [statusMessage, setStatusMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const categories = useMemo(() => {
    return Array.from(
      new Set(products.map((product) => product.category || '').filter(Boolean))
    ).sort()
  }, [products])

  const resetForm = () => {
    setSelectedProductId(null)
    setFormValues({
      title: '',
      price: '',
      description: '',
      category: '',
      image: '',
    })
    setStatusMessage('')
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormValues((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setStatusMessage(selectedProductId ? 'Updating product...' : 'Creating product...')

    const payload = {
      title: formValues.title,
      price: Number(formValues.price) || 0,
      description: formValues.description,
      category: formValues.category || 'other',
      image: formValues.image.trim(),
    }

    try {
      const response = selectedProductId
        ? await axios.put(`${API_URL}/${selectedProductId}`, payload)
        : await axios.post(API_URL, payload)

      const savedProduct = response.data
      if (selectedProductId) {
        onUpdate(savedProduct)
        setStatusMessage('Product updated successfully.')
      } else {
        onCreate(savedProduct)
        setStatusMessage('Product created successfully.')
      }
      resetForm()
    } catch (error) {
      setStatusMessage('Unable to save product. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (product) => {
    setSelectedProductId(product.id)
    setFormValues({
      title: product.title || '',
      price: product.price?.toString() || '',
      description: product.description || '',
      category: product.category || '',
      image: product.image || '',
    })
    setStatusMessage(`Editing product ${product.id}`)
  }

  const handleDelete = async (productId) => {
    if (!window.confirm('Delete this product?')) {
      return
    }

    setSaving(true)
    setStatusMessage('Deleting product...')

    try {
      await axios.delete(`${API_URL}/${productId}`)
      onDelete(productId)
      setStatusMessage('Product deleted successfully.')
      if (selectedProductId === productId) {
        resetForm()
      }
    } catch (error) {
      setStatusMessage('Unable to delete product. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="product-manager">
      <div className="manager-header">
        <h2>Manage products</h2>
        <p>
          Use the form to add a new product, or select an existing item to edit or remove it.
        </p>
      </div>

      <form className="product-manager-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label>
            Title
            <input
              name="title"
              value={formValues.title}
              onChange={handleChange}
              placeholder="Product title"
              required
            />
          </label>
          <label>
            Price
            <input
              name="price"
              type="number"
              step="0.01"
              value={formValues.price}
              onChange={handleChange}
              placeholder="Price"
              required
            />
          </label>
        </div>

        <div className="form-row">
          <label>
            Category
            <input
              name="category"
              value={formValues.category}
              onChange={handleChange}
              placeholder="Category"
              list="product-categories"
            />
            <datalist id="product-categories">
              {categories.map((categoryOption) => (
                <option key={categoryOption} value={categoryOption} />
              ))}
            </datalist>
          </label>
          <label>
            Image URL
            <input
              name="image"
              value={formValues.image}
              onChange={handleChange}
              placeholder="https://..."
            />
          </label>
        </div>

        <label>
          Description
          <textarea
            name="description"
            value={formValues.description}
            onChange={handleChange}
            placeholder="Product description"
            rows={3}
            required
          />
        </label>

        <div className="form-actions">
          <button type="submit" disabled={saving} className="primary-button">
            {selectedProductId ? 'Update Product' : 'Create Product'}
          </button>
          <button type="button" disabled={saving} onClick={resetForm} className="secondary-button">
            Clear
          </button>
        </div>

        {statusMessage && <div className="status-message">{statusMessage}</div>}
      </form>

      {showProductList && (
        <div className="existing-products">
          <h3>Existing products</h3>
          {products.length === 0 ? (
            <div className="status-message">No products loaded yet.</div>
          ) : (
            <div className="product-list">
              {products.slice(0, 10).map((product) => (
                <div className="product-list-item" key={product.id}>
                  <div className="item-meta">
                    <strong>{product.title}</strong>
                    <span>{product.category || 'Uncategorized'}</span>
                  </div>
                  <div className="item-actions">
                    <button
                      type="button"
                      onClick={() => handleEdit(product)}
                      className="secondary-button"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(product.id)}
                      className="danger-button"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default ProductManager
