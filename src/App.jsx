import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ToastProvider } from './context/ToastContext'
import Layout from './components/Layout'
import Dashboard  from './pages/Dashboard'
import Categories from './pages/Categories'
import Users      from './pages/Users'
import Products   from './pages/Products'
import Orders     from './pages/Orders'
import Posts      from './pages/Posts'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Layout>
          <Routes>
            <Route path="/"           element={<Dashboard />}  />
            <Route path="/categories" element={<Categories />} />
            <Route path="/users"      element={<Users />}      />
            <Route path="/products"   element={<Products />}   />
            <Route path="/orders"     element={<Orders />}     />
            <Route path="/posts"      element={<Posts />}      />
          </Routes>
        </Layout>
      </ToastProvider>
    </BrowserRouter>
  )
}
