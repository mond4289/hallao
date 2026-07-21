// src/pages/TypingPage.jsx
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLevels, getTypingProgress, saveTypingResult } from '../api';
import { playCorrect } from '../utils/sound';

function formatTime(ms) {
  const totalSec = Math.floor(ms / 1000);
  const mm = Math.floor(totalSec / 60);
  const ss = totalSec % 60;
  return mm + ':' + String(ss).padStart(2, '0');
}

function isUnlocked(v) {
  return v === true || String(v).toUpperCase() === 'TRUE';
}

function TypingPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('hallao_user') || 'null');

  const [view, setView] = useState('loading');
  const [levels, setLevels] = useState([]);
  const [progress, setProgress] = useState({});
  const [currentLevel, setCurrentLevel] = useState(null);
  const [target, setTarget] = useState(null);
  const [typed, setTyped] = useState('');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [result, setResult] = useState(null);

  const startTimeRef = useRef(null);
  const intervalRef = useRef(null);
  const currentNodeRef = useRef(null);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    loadData();
    return () => clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (view === 'map' && currentNodeRef.current) {
      currentNodeRef.current.scrollIntoView({ block: 'center', behavior: 'auto' });
    }
  }, [view, levels]);

  async function loadData() {
    setView('loading');
    const [levelsRes, progressRes] = await Promise.all([getLevels('typing'), getTypingProgress(user.id)]);
    if (!levelsRes.success) { alert('ໂຫຼດຂໍ້ມູນລົ້ມເຫຼວ: ' + levelsRes.error); return; }
    setLevels(levelsRes.levels);
    setProgress(mapProgress(progressRes.progress));
    setView('map');
  }

  function mapProgress(rows) {
    const map = {};
    (rows || []).forEach(p => {
      map[Number(p.level)] = {
        bestTimeMs: p.best_time_ms ? Number(p.best_time_ms) : null,
        unlocked: isUnlocked(p.unlocked)
      };
    });
    if (!map[1]) map[1] = { bestTimeMs: null, unlocked: true };
    return map;
  }

  function getCurrentLevelNum() {
    const nums = Object.keys(progress).map(Number).sort((a, b) => a - b);
    const notDone = nums.find(n => progress[n].unlocked && !progress[n].bestTimeMs);
    if (notDone) return notDone;
    const unlocked = nums.filter(n => progress[n].unlocked);
    return unlocked.length ? Math.max(...unlocked) : 1;
  }

  function openIntro(levelNum) {
    setCurrentLevel(levelNum);
    setTarget(levels.find(l => l.level === levelNum).items[0]);
    setView('intro');
  }

  function startTyping() {
    setTyped('');
    setElapsedMs(0);
    setResult(null);
    startTimeRef.current = null;
    clearInterval(intervalRef.current);
    setView('play');
  }

  function onTypedChange(e) {
    const val = e.target.value;
    setTyped(val);

    if (startTimeRef.current === null && val.length > 0) {
      startTimeRef.current = Date.now();
      intervalRef.current = setInterval(() => {
        setElapsedMs(Date.now() - startTimeRef.current);
      }, 200);
    }

    if (val === target.kr) {
      clearInterval(intervalRef.current);
      finishTyping(Date.now() - startTimeRef.current);
    }
  }

  async function finishTyping(timeMs) {
    const prog = progress[currentLevel] || { bestTimeMs: null, unlocked: true };
    const isNewBest = !prog.bestTimeMs || timeMs < prog.bestTimeMs;
    setResult({ timeMs, bestMs: isNewBest ? timeMs : prog.bestTimeMs, isNewBest });
    playCorrect();

    await saveTypingResult(user.id, currentLevel, timeMs);
    const progressRes = await getTypingProgress(user.id);
    setProgress(mapProgress(progressRes.progress));
  }

  function renderTarget() {
    return target.kr.split('').map((ch, i) => {
      let cls = 'ty-pending';
      if (i < typed.length) cls = typed[i] === ch ? 'ty-correct' : 'ty-wrong';
      return <span key={i} className={cls}>{ch}</span>;
    });
  }

  function renderMap() {
    const currentLevelNum = getCurrentLevelNum();
    return (
      <div className="screen-inner">
        <div className="alpha-header">
          <div className="back-circle" onClick={() => navigate('/home')}>←</div>
          <div>
            <div className="alpha-title">ຝຶກພິມ</div>
            <div className="alpha-sub">ເລືອກລະດັບ — ເວລາດີທີ່ສຸດຈະຖືກບັນທຶກ</div>
          </div>
        </div>
        <div className="level-map-scroll">
          {[...levels].reverse().map(lv => {
            const p = progress[lv.level] || { bestTimeMs: null, unlocked: false };
            const isCurrent = lv.level === currentLevelNum;
            return (
              <div key={lv.level} className="map-node-wrap" ref={isCurrent ? currentNodeRef : null}>
                <div
                  className={`map-node ${p.unlocked ? '' : 'locked'} ${isCurrent ? 'current' : ''}`}
                  onClick={() => p.unlocked ? openIntro(lv.level) : alert('ຕ້ອງຜ່ານລະດັບກ່ອນໜ້າກ່ອນ')}
                >
                  <div style={{ fontSize: 10, color: '#8A7180', fontWeight: 700 }}>
                    {p.bestTimeMs ? formatTime(p.bestTimeMs) : '—:—'}
                  </div>
                  <div className="map-circle">{p.unlocked ? lv.level : '🔒'}</div>
                  <div className="map-label">ລະດັບ {lv.level}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderIntro() {
    return (
      <div className="screen-inner">
        <div className="alpha-header">
          <div className="back-circle" onClick={() => setView('map')}>←</div>
          <div>
            <div className="alpha-title">ຝຶກພິມ</div>
            <div className="alpha-sub">ລະດັບ {currentLevel}</div>
          </div>
        </div>
        <div className="preview-body">
          <p className="preview-intro">ອ່ານປະໂຫຍກນີ້ໃຫ້ຄຸ້ນກ່ອນ ແລ້ວກົດເລີ່ມພິມ — ລະບົບຈະຈັບເວລາທັນທີທີ່ພິມໂຕແລກ</p>
          <div className="preview-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{target.kr}</div>
            <div className="preview-lo">{target.lo}</div>
          </div>
          <div style={{ flex: 1 }} />
          <button className="btn-primary" onClick={startTyping}>ເລີ່ມພິມ</button>
        </div>
      </div>
    );
  }

  function renderPlay() {
    return (
      <div className="screen-inner">
        <div className="quiz-header">
          <div className="back-circle" onClick={() => { clearInterval(intervalRef.current); setView('map'); }}>←</div>
          <div className="typing-timer">{formatTime(elapsedMs)}</div>
        </div>
        <div className="quiz-body" style={{ justifyContent: 'flex-start', paddingTop: 14 }}>
          <div className="typing-target">{renderTarget()}</div>
          <textarea
            className="typing-input"
            value={typed}
            onChange={onTypedChange}
            placeholder="ພິມປະໂຫຍກຢູ່ນີ້..."
            autoComplete="off"
            spellCheck="false"
          />
        </div>

        {result && (
          <div className="result-overlay show">
            <div className="result-card">
              {result.isNewBest && <div style={{ fontSize: 12, color: '#C9992E', fontWeight: 800, marginBottom: 6 }}>🏆 ສະຖິຕິໃໝ່!</div>}
              <div className="result-title">ພິມສຳເລັດ!</div>
              <div className="result-sub">ເວລາຄັ້ງນີ້: <b>{formatTime(result.timeMs)}</b></div>
              <div className="result-sub">ເວລາດີທີ່ສຸດ: <b>{formatTime(result.bestMs)}</b></div>
              <div className="result-buttons">
                <button className="btn-secondary" onClick={startTyping}>ພິມຄືນ</button>
                {currentLevel < levels.length && (
                  <button className="btn-primary" onClick={() => openIntro(currentLevel + 1)}>ລະດັບຕໍ່ໄປ</button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (view === 'loading') return <div className="app-shell bg-butter" style={{ padding: 40, textAlign: 'center' }}>ກຳລັງໂຫຼດ...</div>;

  const bgClass = view === 'map' ? 'bg-lavender' : view === 'intro' ? 'bg-mint' : 'bg-butter';

  return (
    <div className={`app-shell ${bgClass}`}>
      {view === 'map' && renderMap()}
      {view === 'intro' && renderIntro()}
      {view === 'play' && renderPlay()}
    </div>
  );
}

export default TypingPage;