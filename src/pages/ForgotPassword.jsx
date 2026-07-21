// src/pages/ForgotPassword.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { verifyIdentity, resetPassword } from '../api';

const FIELD_LABELS = {
  firstName: 'ຊື່', lastName: 'ນາມສະກຸນ', gender: 'ເພດ', age: 'ອາຍຸ'
};

function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ username: '', firstName: '', lastName: '', gender: '', age: '' });
  const [mismatches, setMismatches] = useState([]);
  const [error, setError] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passError, setPassError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function update(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  async function handleVerify() {
    setError('');
    setMismatches([]);
    setLoading(true);
    const res = await verifyIdentity(form);
    setLoading(false);

    if (res.success) {
      setStep(2);
    } else if (res.error === 'MISMATCH') {
      setMismatches(res.mismatches);
    } else if (res.error === 'USER_NOT_FOUND') {
      setError('ບໍ່ພົບບັນຊີນີ້');
    } else {
      setError('ເກີດຂໍ້ຜິດພາດ: ' + res.error);
    }
  }

  async function handleResetPassword() {
    setPassError('');
    if (!newPassword || newPassword.length < 6) {
      setPassError('ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ໂຕ');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassError('ລະຫັດຜ່ານທັງສອງບໍ່ຕົງກັນ');
      return;
    }
    setLoading(true);
    const res = await resetPassword(form.username, newPassword);
    setLoading(false);

    if (res.success) {
      navigate('/login');
    } else {
      setPassError('ເກີດຂໍ້ຜິດພາດ: ' + res.error);
    }
  }

  return (
    <div className="app-shell bg-pink">
      <div style={{ padding: '44px 32px 0', textAlign: 'center', flexShrink: 0 }}>
        <h1 className="brand" style={{ fontSize: 24 }}>
          {step === 1 ? 'ຢືນຢັນຕົວຕົນ' : 'ຕັ້ງລະຫັດຜ່ານໃໝ່'}
        </h1>
      </div>

      <div className="scroll-area" style={{ padding: '24px 32px' }}>
        {step === 1 && (
          <>
            <div className="field">
              <label>ຊື່ບັນຊີ</label>
              <input type="text" value={form.username} onChange={e => update('username', e.target.value)} />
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
                  <option value="">-- ເລືອກ --</option>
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
            {mismatches.length > 0 && (
              <p className="error-text">
                ຂໍ້ມູນບໍ່ຕົງກັນ: {mismatches.map(m => FIELD_LABELS[m] || m).join(', ')}
              </p>
            )}

            <button className="btn-primary" onClick={handleVerify} disabled={loading}>
              {loading ? 'ກຳລັງກວດສອບ...' : 'ຖັດໄປ'}
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="field">
              <label>ລະຫັດຜ່ານໃໝ່</label>
              <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
            </div>
            <div className="field">
              <label>ຢືນຢັນລະຫັດຜ່ານໃໝ່</label>
              <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
            </div>

            {passError && <p className="error-text">{passError}</p>}

            <button className="btn-primary" onClick={handleResetPassword} disabled={loading}>
              {loading ? 'ກຳລັງບັນທຶກ...' : 'ບັນທຶກລະຫັດຜ່ານໃໝ່'}
            </button>
          </>
        )}

        <p className="link-row"><Link to="/login">← ກັບຄືນໜ້າເຂົ້າສູ່ລະບົບ</Link></p>
      </div>

      <div className="footer-credit">By: Laymond</div>
    </div>
  );
}

export default ForgotPassword;