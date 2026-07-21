// src/pages/AccountPage.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateProfile } from '../api';
import { stopBgm } from '../utils/sound';
import { HomeIcon, SettingsIcon, AccountIcon } from '../components/NavIcons';

function AccountPage() {
  const navigate = useNavigate();
  const storedUser = JSON.parse(localStorage.getItem('hallao_user') || 'null');

  const [form, setForm] = useState({
    firstName: storedUser?.firstName || '',
    lastName: storedUser?.lastName || '',
    gender: storedUser?.gender || 'ຊາຍ',
    age: storedUser?.age || '',
  });
  const [avatarPreview, setAvatarPreview] = useState(storedUser?.avatarUrl || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  function update(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  function onAvatarChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
  }

  async function handleSave() {
    setSaving(true);
    setMessage('');
    const res = await updateProfile({
      userId: storedUser.id,
      firstName: form.firstName,
      lastName: form.lastName,
      gender: form.gender,
      age: form.age,
      avatarUrl: avatarPreview,
    });
    setSaving(false);

    if (res.success) {
      const updatedUser = { ...storedUser, ...form, avatarUrl: avatarPreview };
      localStorage.setItem('hallao_user', JSON.stringify(updatedUser));
      setMessage('ບັນທຶກຂໍ້ມູນສຳເລັດ');
    } else {
      setMessage('ເກີດຂໍ້ຜິດພາດ: ' + res.error);
    }
  }

  function handleLogout() {
    localStorage.removeItem('hallao_user');
    stopBgm();
    navigate('/login');
  }

  return (
    <div className="app-shell bg-pink">
      <div className="home-header"><h1 className="brand" style={{ fontSize: 22 }}>ຂໍ້ມູນບັນຊີ</h1></div>

      <div className="account-body">
        <div className="avatar-wrap">
          <div
            className="avatar-circle"
            style={avatarPreview ? { backgroundImage: `url(${avatarPreview})` } : {}}
          >
            {!avatarPreview && '👤'}
          </div>
          <label className="avatar-edit" htmlFor="avatar-file">✏️</label>
          <input id="avatar-file" type="file" accept="image/*" style={{ display: 'none' }} onChange={onAvatarChange} />
        </div>

        <div className="field">
          <label>ຊື່ບັນຊີ (Username)</label>
          <input type="text" value={storedUser?.username || ''} disabled />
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
              <option>ຊາຍ</option><option>ຍິງ</option><option>ອື່ນໆ</option>
            </select>
          </div>
          <div className="field">
            <label>ອາຍຸ</label>
            <input type="number" value={form.age} onChange={e => update('age', e.target.value)} />
          </div>
        </div>

        {message && <p className={message.includes('ຜິດພາດ') ? 'error-text' : 'ok-text'} style={{ textAlign: 'center' }}>{message}</p>}

        <button className="btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'ກຳລັງບັນທຶກ...' : 'ບັນທຶກການປ່ຽນແປງ'}
        </button>
        <button className="btn-secondary logout-btn" onClick={handleLogout}>ອອກຈາກລະບົບ (Logout)</button>
      </div>

      <div className="bottom-nav">
        <div className="nav-item" onClick={() => navigate('/home')}>
          <HomeIcon /><span>ໜ້າຫຼັກ</span>
        </div>
        <div className="nav-item" onClick={() => navigate('/settings')}>
          <SettingsIcon /><span>ຕັ້ງຄ່າ</span>
        </div>
        <div className="nav-item active" onClick={() => navigate('/account')}>
          <AccountIcon /><span>ຂໍ້ມູນບັນຊີ</span>
        </div>
      </div>
    </div>
  );
}

export default AccountPage;