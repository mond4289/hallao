// src/pages/SettingsPage.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { syncBgmSettings } from '../utils/sound';
import { HomeIcon, SettingsIcon, AccountIcon } from '../components/NavIcons';

const THEMES = {
  sakura: { '--pink': '#FFC2D1', '--pink-deep': '#FF9FB6', '--mint': '#B8EAD6', '--mint-deep': '#8FDBBB',
    '--lavender': '#D9CFF2', '--lavender-deep': '#B9A6E8', '--gold': '#C9992E', '--gold-soft': '#E8C878',
    '--butter': '#FFE9A8', '--butter-deep': '#FBD467' },
  ocean: { '--pink': '#BEE3F8', '--pink-deep': '#8FCFEF', '--mint': '#B9EDE0', '--mint-deep': '#7FDBC4',
    '--lavender': '#C9D6F5', '--lavender-deep': '#A9BCEF', '--gold': '#4FA8A0', '--gold-soft': '#8FD1C9',
    '--butter': '#FCEBC0', '--butter-deep': '#F5D98A' },
  peach: { '--pink': '#FFD9C2', '--pink-deep': '#FFB98F', '--mint': '#CDE7C8', '--mint-deep': '#A9D6A0',
    '--lavender': '#E3C9F2', '--lavender-deep': '#C9A0E8', '--gold': '#C97F3C', '--gold-soft': '#E8B27E',
    '--butter': '#FFEFC2', '--butter-deep': '#FFD98A' }
};

function applyTheme(name) {
  const t = THEMES[name];
  Object.keys(t).forEach(k => document.documentElement.style.setProperty(k, t[k]));
  localStorage.setItem('hallao_theme', name);
}

function SettingsPage() {
  const navigate = useNavigate();
  const [soundOn, setSoundOn] = useState(localStorage.getItem('hallao_sound') !== 'off');
  const [volume, setVolume] = useState(Number(localStorage.getItem('hallao_volume') || 30));
  const [theme, setTheme] = useState(localStorage.getItem('hallao_theme') || 'sakura');

  useEffect(() => { applyTheme(theme); }, []);

  function toggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    localStorage.setItem('hallao_sound', next ? 'on' : 'off');
    syncBgmSettings();
  }

  function changeVolume(val) {
    setVolume(val);
    localStorage.setItem('hallao_volume', val);
    syncBgmSettings();
  }

  function selectTheme(name) {
    setTheme(name);
    applyTheme(name);
  }

  return (
    <div className="app-shell bg-pink">
      <div className="home-header"><h1 className="brand" style={{ fontSize: 22 }}>ຕັ້ງຄ່າ</h1></div>

      <div className="settings-body">
        <div className="settings-section">
          <div className="settings-row">
            <span>🔊 ສຽງໃນແອັບ</span>
            <label className="switch">
              <input type="checkbox" checked={soundOn} onChange={toggleSound} />
              <span className="switch-slider" />
            </label>
          </div>
          <div className={`volume-row ${!soundOn ? 'disabled' : ''}`}>
            <span>🔉</span>
            <input
              type="range" min="0" max="100" value={volume}
              onChange={e => changeVolume(Number(e.target.value))}
              style={{ background: `linear-gradient(90deg, var(--mint-deep) ${volume}%, #E9E3E6 ${volume}%)` }}
            />
            <span style={{ fontSize: 12, width: 36, textAlign: 'right' }}>{volume}%</span>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-label">🎨 ໂທນສີ</div>
          <div className="theme-row">
            {Object.keys(THEMES).map(name => (
              <div
                key={name}
                className={`theme-swatch ${theme === name ? 'active' : ''}`}
                onClick={() => selectTheme(name)}
              >
                <div className="swatch-dot" style={{
                  background: `linear-gradient(135deg, ${THEMES[name]['--pink']}, ${THEMES[name]['--mint']}, ${THEMES[name]['--lavender']})`
                }} />
                <span>{name === 'sakura' ? 'ຊາກຸຣະ' : name === 'ocean' ? 'ທະເລ' : 'ພິນລົມ'}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="settings-section">
          <a className="settings-link" href="https://wa.me/qr/ZHBVP3RGTJF5B1" target="_blank" rel="noopener noreferrer">
            💬 ຕິດຕໍ່ຜູ້ພັດທະນາ (WhatsApp)
          </a>
        </div>
      </div>

      <div className="bottom-nav">
        <div className="nav-item" onClick={() => navigate('/home')}>
          <HomeIcon /><span>ໜ້າຫຼັກ</span>
        </div>
        <div className="nav-item active" onClick={() => navigate('/settings')}>
          <SettingsIcon /><span>ຕັ້ງຄ່າ</span>
        </div>
        <div className="nav-item" onClick={() => navigate('/account')}>
          <AccountIcon /><span>ຂໍ້ມູນບັນຊີ</span>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;