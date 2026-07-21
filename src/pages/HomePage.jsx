// src/pages/HomePage.jsx
import { useNavigate } from 'react-router-dom';
import { HomeIcon, SettingsIcon, AccountIcon } from '../components/NavIcons';

function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="app-shell bg-mint">
      <div className="home-header">
        <h1 className="brand" style={{ fontSize: 24 }}>HALLAO</h1>
        <p style={{ fontSize: 11, color: '#8A7180', margin: 0 }}>By: Laymond</p>
      </div>

      <div className="path-wrap">

        <div className="level-row left">
          <div className="level-node level-1" onClick={() => navigate('/learn/alphabet')}>
            <div className="level-circle">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
                <text x="12" y="18" textAnchor="middle" fontSize="16" fontWeight="700" fill="#4A2E3B">가</text>
              </svg>
            </div>
            <div className="level-label">ອັກສອນ<br /><span className="level-label-kr">자모</span></div>
          </div>
        </div>
        <div className="connector-wrap left"><div className="connector" /></div>

        <div className="level-row right">
          <div className="level-node level-2" onClick={() => navigate('/learn/vocab')}>
            <div className="level-circle">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#4A2E3B" strokeWidth="1.8">
                <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17Z" />
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              </svg>
            </div>
            <div className="level-label">ຄຳສັບ<br /><span className="level-label-kr">단어</span></div>
          </div>
        </div>
        <div className="connector-wrap right"><div className="connector" /></div>

        <div className="level-row left">
          <div className="level-node level-3" onClick={() => navigate('/learn/sentence')}>
            <div className="level-circle">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#4A2E3B" strokeWidth="1.8">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
              </svg>
            </div>
            <div className="level-label">ປະໂຫຍກ<br /><span className="level-label-kr">문장</span></div>
          </div>
        </div>
        <div className="connector-wrap left"><div className="connector" /></div>

        <div className="level-row right">
          <div className="level-node level-4" onClick={() => navigate('/typing')}>
            <div className="level-circle">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#4A2E3B" strokeWidth="1.8">
                <rect x="2" y="6" width="20" height="13" rx="2" />
                <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8" />
              </svg>
            </div>
            <div className="level-label">ຝຶກພິມ<br /><span className="level-label-kr">타이핑</span></div>
          </div>
        </div>

      </div>

      <div className="bottom-nav">
        <div className="nav-item active" onClick={() => navigate('/home')}>
          <HomeIcon /><span>ໜ້າຫຼັກ</span>
        </div>
        <div className="nav-item" onClick={() => navigate('/settings')}>
          <SettingsIcon /><span>ຕັ້ງຄ່າ</span>
        </div>
        <div className="nav-item" onClick={() => navigate('/account')}>
          <AccountIcon /><span>ຂໍ້ມູນບັນຊີ</span>
        </div>
      </div>
    </div>
  );
}

export default HomePage;