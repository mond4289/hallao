// src/pages/RegisterPage.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register, checkUsername } from '../api';

function RegisterPage() {
  const [form, setForm] = useState({
    username: '', password: '', firstName: '', lastName: '', gender: 'ຊາຍ', age: ''
  });
  const [usernameStatus, setUsernameStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function update(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  let debounceTimer;
  function handleUsernameChange(value) {
    update('username', value);
    setUsernameStatus('');
    clearTimeout(debounceTimer);
    if (!value.trim()) return;
    debounceTimer = setTimeout(async () => {
      setUsernameStatus('checking');
      const res = await checkUsername(value.trim().toLowerCase());
      if (res.success) {
        setUsernameStatus(res.exists ? 'taken' : 'ok');
      }
    }, 400);
  }

  async function handleRegister() {
    setError('');
    if (!form.username || !form.password || !form.firstName || !form.lastName || !form.age) {
      setError('ກະລຸນາຕື່ມຂໍ້ມູນໃຫ້ຄົບຖ້ວນ');
      return;
    }
    if (usernameStatus === 'taken') {
      setError('ຊື່ນີ້ມີຜູ້ໃຊ້ແລ້ວ, ກະລຸນາປ່ຽນຊື່ບັນຊີ');
      return;
    }

    setLoading(true);
    const res = await register(form);
    setLoading(false);

    if (res.success) {
      navigate('/login');
    } else if (res.error === 'USERNAME_TAKEN') {
      setError('ຊື່ນີ້ມີຜູ້ໃຊ້ແລ້ວ, ກະລຸນາປ່ຽນຊື່ບັນຊີ');
      setUsernameStatus('taken');
    } else {
      setError('ເກີດຂໍ້ຜິດພາດ: ' + res.error);
    }
  }

  return (
    <div className="app-shell bg-pink">
      <div style={{ padding: '44px 32px 0', textAlign: 'center', flexShrink: 0 }}>
        <h1 className="brand" style={{ fontSize: 28 }}>ລົງທະບຽນ</h1>
      </div>

      <div className="scroll-area" style={{ padding: '24px 32px' }}>
        <div className="field">
          <label>ຊື່ບັນຊີ (ພາສາອັງກິດ)</label>
          <input
            type="text"
            value={form.username}
            onChange={e => handleUsernameChange(e.target.value)}
            placeholder="username"
          />
          {usernameStatus === 'checking' && <span className="ok-text" style={{color:'#8A7180'}}>ກຳລັງກວດສອບ...</span>}
          {usernameStatus === 'ok' && <span className="ok-text">ຊື່ນີ້ສາມາດໃຊ້ໄດ້</span>}
          {usernameStatus === 'taken' && <span className="error-text" style={{textAlign:'left', margin:0}}>ຊື່ນີ້ມີຜູ້ໃຊ້ແລ້ວ</span>}
        </div>

        <div className="field">
          <label>ລະຫັດຜ່ານ</label>
          <input
            type="password"
            value={form.password}
            onChange={e => update('password', e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <div className="row-2">
          <div className="field">
            <label>ຊື່</label>
            <input type="text" value={form.firstName} onChange={e => update('firstName', e.target.value)} />
          </div>
          <div className="field">
            <label>ນາມສະກຸນ</label>
            <input type="text" value={form.lastName} onChange={e => update('lastName', e.target.value)} />
          </div>
        </div>

        <div className="row-2">
          <div className="field">
            <label>ເພດ</label>
            <select value={form.gender} onChange={e => update('gender', e.target.value)}>
              <option>ຊາຍ</option>
              <option>ຍິງ</option>
              <option>ອື່ນໆ</option>
            </select>
          </div>
          <div className="field">
            <label>ອາຍຸ</label>
            <input type="number" value={form.age} onChange={e => update('age', e.target.value)} />
          </div>
        </div>

        {error && <p className="error-text">{error}</p>}

        <button className="btn-primary" onClick={handleRegister} disabled={loading}>
          {loading ? 'ກຳລັງລົງທະບຽນ...' : 'ລົງທະບຽນ'}
        </button>

        <p className="link-row">ມີບັນຊີແລ້ວ? <Link to="/login">ເຂົ້າສູ່ລະບົບ</Link></p>
      </div>

      <div className="footer-credit">By: Laymond</div>
    </div>
  );
}

export default RegisterPage;