// src/pages/LoginPage.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../api';
import { playLoginJingle, startBgm } from '../utils/sound';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin() {
    setError('');
    if (!username || !password) {
      setError('ກະລຸນາໃສ່ຊື່ບັນຊີ ແລະ ລະຫັດຜ່ານ');
      return;
    }
    setLoading(true);
    const res = await login(username, password);
    setLoading(false);

    if (res.success) {
      localStorage.setItem('hallao_user', JSON.stringify(res.user));
      playLoginJingle();
      startBgm(); // ຈະຫຼິ້ນຕໍ່ໆໄປ ວົນຊ້ຳ ຈົນກວ່າຈະ logout ຫຼືປິດສຽງໃນຕັ້ງຄ່າ
      navigate('/home');
    } else if (res.error === 'WRONG_PASSWORD') {
      setError('ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ');
    } else if (res.error === 'USER_NOT_FOUND') {
      setError('ບໍ່ພົບບັນຊີນີ້');
    } else {
      setError('ເກີດຂໍ້ຜິດພາດ: ' + res.error);
    }
  }

  return (
    <div className="app-shell bg-pink">
      <div style={{ padding: '56px 32px 0', textAlign: 'center', flexShrink: 0 }}>
        <h1 className="brand">HALLAO</h1>
      </div>

      <div className="scroll-area" style={{ padding: '36px 32px 24px' }}>
        <div className="field">
          <label>ຊື່ບັນຊີ</label>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="ປ້ອນຊື່ບັນຊີ"
          />
        </div>
        <div className="field">
          <label>ລະຫັດຜ່ານ</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        {error && <p className="error-text">{error}</p>}

        <button className="btn-primary" onClick={handleLogin} disabled={loading}>
          {loading ? 'ກຳລັງກວດສອບ...' : 'ເຂົ້າສູ່ລະບົບ'}
        </button>
        <button className="btn-secondary" onClick={() => navigate('/register')}>
          ລົງທະບຽນ
        </button>

        <p className="link-row">
          ຍັງບໍ່ມີບັນຊີ? <Link to="/register">ສະໝັກສະມາຊິກ</Link>
        </p>
        <p className="link-row">
          ລືມລະຫັດຜ່ານ? <Link to="/forgot">ປ່ຽນລະຫັດຜ່ານ</Link>
        </p>
      </div>

      <div className="footer-credit">By: Laymond</div>
    </div>
  );
}

export default LoginPage;