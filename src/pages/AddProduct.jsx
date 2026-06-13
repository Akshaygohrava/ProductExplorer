import ProductManager from '../components/ProductManager'

const AddProduct = ({ products, loading, error, onCreate, onUpdate, onDelete }) => {
  return (
    <section className="add-product-page home-page">
      <div className="page-header">
        <div>
          <h1>Add Product</h1>
          <p>Create, update, and delete products from this page.</p>
        </div>
      </div>

      {loading ? (
        <div className="status-message">Loading product manager...</div>
      ) : error ? (
        <div className="status-message error">{error}</div>
      ) : (
        <ProductManager
          products={products}
          onCreate={onCreate}
          onUpdate={onUpdate}
          onDelete={onDelete}
          showProductList={false}
        />
      )}
    </section>
  )
}

export default AddProduct
