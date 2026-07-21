// src/App.jsx
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPassword from './pages/ForgotPassword';
import HomePage from './pages/HomePage';
import LearnPage from './pages/LearnPage';
import TypingPage from './pages/TypingPage';
import SettingsPage from './pages/SettingsPage';
import AccountPage from './pages/AccountPage';
import { playClick } from './utils/sound';
import './styles/globals.css';
import './styles/extra.css';

const NO_FORCE_HOME = ['/login', '/register', '/forgot', '/'];

function ForceHomeOnFreshLoad() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const user = localStorage.getItem('hallao_user');
    if (user && !NO_FORCE_HOME.includes(location.pathname)) {
      navigate('/home', { replace: true });
    }
  }, []); 

  return null;
}

function App() {
  useEffect(() => {
    function handleClick(e) {
      const el = e.target.closest(
        'button, .level-node, .map-node, .module-card, .nav-item, .quiz-opt, .theme-swatch, .back-circle, a'
      );
      if (el && !el.disabled) playClick();
    }
    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  return (
    <BrowserRouter>
      <ForceHomeOnFreshLoad />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot" element={<ForgotPassword />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/learn/:moduleKey" element={<LearnPage />} />
        <Route path="/typing" element={<TypingPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/account" element={<AccountPage />} />
      </Routes>

      <audio id="bgm-audio" src="/audio/bgm.mp3" preload="auto" />
    </BrowserRouter>
  );
}

export default App;