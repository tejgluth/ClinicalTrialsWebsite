import { Routes, Route, Link } from 'react-router-dom'
import SurveyPage from './pages/SurveyPage'
import ResultsPage from './pages/ResultsPage'
import AboutPage from './pages/AboutPage'
import './App.css'

function App() {
  return (
    <div className="app">
      <header style={{ marginBottom: '1.5rem', borderBottom: '1px solid #eee', paddingBottom: '0.75rem' }}>
        <nav style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/">Survey</Link>
          <Link to="/results">Results</Link>
          <Link to="/about">About</Link>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<SurveyPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
