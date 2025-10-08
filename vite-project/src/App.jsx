import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './App.css'
import StrapiExample from './pages/Home'
function App() {

  return (
    <>
        <Router>
          <Routes>
            <Route path="/" element={<StrapiExample />} />
          </Routes>
        </Router>
    </>
  )
}

export default App
