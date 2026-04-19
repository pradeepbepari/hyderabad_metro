import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ToastProvider from './components/Toast'
import Home from './pages/Home'
import Booking from './pages/Booking'
import MyTickets from './pages/MyTickets'
import TicketDetails from './pages/TicketDetails'

function App() {
  return (
    <ToastProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/book" element={<Booking />} />
          <Route path="/tickets" element={<MyTickets />} />
          <Route path="/tickets/:id" element={<TicketDetails />} />
        </Routes>
      </Layout>
    </ToastProvider>
  )
}

export default App 
