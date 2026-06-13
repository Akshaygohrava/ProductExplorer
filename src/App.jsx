import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import axios from 'axios'
import './App.css'
import NavBar from './components/NavBar'
import Footer from './components/Footer'
import Home from './components/Home'
import Favorites from './pages/Favorites'
import SearchResults from './pages/SearchResults'
import ProductDetails from './pages/ProductDetails'
import AddProduct from './pages/AddProduct'

const API_URL = 'https://fakestoreapi.com/products'

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    axios
      .get(API_URL)
      .then((response) => {
        setProducts(response.data)
      })
      .catch((err) => {
        setError(err.message || 'Unable to load products')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const handleAddProduct = (newProduct) => {
    setProducts((current) => [newProduct, ...current])
  }

  const handleUpdateProduct = (updatedProduct) => {
    setProducts((current) =>
      current.map((product) => (product.id === updatedProduct.id ? updatedProduct : product))
    )
  }

  const handleDeleteProduct = (deletedId) => {
    setProducts((current) => current.filter((product) => product.id !== deletedId))
  }

  return (
    <BrowserRouter>
      <NavBar />
      <main className="page-container">
        <Routes>
          <Route
            path="/"
            element={
              <Home products={products} loading={loading} error={error} />
            }
          />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/search" element={<SearchResults />} />
          <Route
            path="/product/:id"
            element={
              <ProductDetails
                products={products}
                onUpdate={handleUpdateProduct}
                onDelete={handleDeleteProduct}
              />
            }
          />
          <Route
            path="/add-product"
            element={
              <AddProduct
                products={products}
                loading={loading}
                error={error}
                onCreate={handleAddProduct}
                onUpdate={handleUpdateProduct}
                onDelete={handleDeleteProduct}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
+      <Footer />
    </BrowserRouter>
  )
}

export default App
