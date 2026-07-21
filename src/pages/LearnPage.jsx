// src/pages/LearnPage.jsx
import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getLevels, getProgress, saveProgress } from '../api';
import { playCorrect, playWrong, playLevelWin, playLevelLose } from '../utils/sound';

const MODULE_CONFIG = {
  alphabet: {
    title: 'ອັກສອນເກົາຫຼີ', answerField: 'sound', previewCols: 3,
    promptFront: 'ໂຕເກົາຫຼີ', promptBack: 'ຄຳອ່ານ', previewTitle: 'ອັກສອນ/ສະຫຼະໃນລະດັບນີ້'
  },
  vocab: {
    title: 'ຄຳສັບເກົາຫຼີ', answerField: 'lo', previewCols: 2,
    promptFront: 'ຄຳສັບ', promptBack: 'ຄຳແປ', previewTitle: 'ຄຳສັບໃນລະດັບນີ້'
  },
  sentence: {
    title: 'ປະໂຫຍກເກົາຫຼີ', answerField: 'lo', previewCols: 2,
    promptFront: 'ປະໂຫຍກ', promptBack: 'ຄຳແປ', previewTitle: 'ປະໂຫຍກໃນລະດັບນີ້'
  },
};

function StarIcon({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16">
      <polygon
        fill={filled ? '#C9992E' : '#E7E0E4'}
        points="12,2 15,9 22,9.5 16.5,14 18.5,21 12,17 5.5,21 7.5,14 2,9.5 9,9"
      />
    </svg>
  );
}

function groupByCategory(items) {
  const groups = [];
  items.forEach(it => {
    const cat = (it.category || '').trim();
    const last = groups[groups.length - 1];
    if (last && last.category === cat) {
      last.items.push(it);
    } else {
      groups.push({ category: cat, items: [it] });
    }
  });
  return groups;
}

// Google Sheets ປ່ຽນ "TRUE"/"FALSE" (text) ເປັນ Boolean type ອັດຕະໂນມັດ —
// ຮອງຮັບໄດ້ທັງ boolean ຈິງ ແລະ string (ບໍ່ສົນໂຕພິມໃຫຍ່/ນ້ອຍ) ກັນບັນຫານີ້
function isUnlocked(v) {
  return v === true || String(v).toUpperCase() === 'TRUE';
}

function LearnPage() {
  const { moduleKey } = useParams();
  const navigate = useNavigate();
  const config = MODULE_CONFIG[moduleKey];
  const user = JSON.parse(localStorage.getItem('hallao_user') || 'null');

  const [view, setView] = useState('loading');
  const [levels, setLevels] = useState([]);
  const [progress, setProgress] = useState({});
  const [currentLevel, setCurrentLevel] = useState(null);
  const [quiz, setQuiz] = useState(null);       // { items, roundsQueue, roundIndex, wrong, history }
  const [round, setRound] = useState(null);     // ຮອບປັດຈຸບັນ {correct, options, askFront}
  const [answered, setAnswered] = useState(null);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  const currentNodeRef = useRef(null);
  const finishingRef = useRef(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    loadData();
  }, [moduleKey]);

  useEffect(() => {
    if (view === 'map' && currentNodeRef.current) {
      currentNodeRef.current.scrollIntoView({ block: 'center', behavior: 'auto' });
    }
  }, [view, levels]);

  async function loadData() {
    setView('loading');
    try {
      const [levelsRes, progressRes] = await Promise.all([
        getLevels(moduleKey),
        getProgress(user.id, moduleKey),
      ]);
      if (!levelsRes.success) { alert('ໂຫຼດຂໍ້ມູນລົ້ມເຫຼວ: ' + levelsRes.error); return; }

      const progMap = {};
      (progressRes.progress || []).forEach(p => {
        progMap[Number(p.level)] = { stars: Number(p.stars), unlocked: isUnlocked(p.unlocked) };
      });
      if (!progMap[1]) progMap[1] = { stars: 0, unlocked: true };

      setLevels(levelsRes.levels);
      setProgress(progMap);
      setView('map');
    } catch (err) {
      console.error('loadData error:', err);
      alert('ເຊື່ອມຕໍ່ Google Sheets ບໍ່ໄດ້: ' + err.message);
    }
  }

  function getCurrentLevelNum() {
    const nums = Object.keys(progress).map(Number).sort((a, b) => a - b);
    const notDone = nums.find(n => progress[n].unlocked && progress[n].stars === 0);
    if (notDone) return notDone;
    const unlocked = nums.filter(n => progress[n].unlocked);
    return unlocked.length ? Math.max(...unlocked) : 1;
  }

  function openPreview(levelNum) {
    setCurrentLevel(levelNum);
    setView('preview');
  }

  function renderMap() {
    const currentLevelNum = getCurrentLevelNum();
    return (
      <div className="screen-inner">
        <div className="alpha-header">
          <div className="back-circle" onClick={() => navigate('/home')}>←</div>
          <div>
            <div className="alpha-title">{config.title}</div>
            <div className="alpha-sub">ເລືອກລະດັບທີ່ຈະຫຼີ້ນ</div>
          </div>
        </div>
        <div className="level-map-scroll">
          {[...levels].reverse().map(lv => {
            const p = progress[lv.level] || { stars: 0, unlocked: false };
            const isCurrent = lv.level === currentLevelNum;
            return (
              <div key={lv.level} className="map-node-wrap" ref={isCurrent ? currentNodeRef : null}>
                <div
                  className={`map-node ${p.unlocked ? '' : 'locked'} ${isCurrent ? 'current' : ''}`}
                  onClick={() => p.unlocked ? openPreview(lv.level) : alert('ຕ້ອງຜ່ານລະດັບກ່ອນໜ້າກ່ອນ (ໄດ້ຢ່າງໜ້ອຍ 1 ດາວ)')}
                >
                  <div className="map-stars">
                    {[1, 2, 3].map(n => <StarIcon key={n} filled={n <= p.stars} />)}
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

  function renderPreview() {
    const items = levels.find(l => l.level === currentLevel)?.items || [];
    const groups = groupByCategory(items);

    return (
      <div className="screen-inner">
        <div className="alpha-header">
          <div className="back-circle" onClick={() => setView('map')}>←</div>
          <div>
            <div className="alpha-title">{config.previewTitle}</div>
            <div className="alpha-sub">ລະດັບ {currentLevel}</div>
          </div>
        </div>
        <div className="preview-body">
          <p className="preview-intro">ອ່ານ ແລະ ຈື່ຈຳລາຍການນີ້ກ່ອນ ແລ້ວກົດເລີ່ມ (ແຕ່ລະລາຍການຈະຖືກຖາມ 2 ຄັ້ງ)</p>
          <div className="preview-list">
            {groups.map((g, gi) => (
              <div key={gi}>
                {g.category && <div className="preview-category">{g.category}</div>}
                {g.items.map((it, i) => (
                  <div key={i} className={`preview-row ${config.previewCols === 2 ? 'two-col' : ''}`}>
                    <div className="preview-kr">{it.kr}</div>
                    <div className="preview-lo">{it.lo}</div>
                    {config.previewCols === 3 && <div className="preview-sound">{it.sound}</div>}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <button className="btn-primary" onClick={() => startQuiz(items)}>ເລີ່ມ</button>
        </div>
      </div>
    );
  }

  /* ================= QUIZ ================= */

  function pickDistractors(correctKr, pool) {
    const others = pool.filter(p => p.kr !== correctKr);
    return [...others].sort(() => Math.random() - 0.5).slice(0, 2);
  }

  // ສ້າງ options (ຄຳຕອບ 3 ໂຕເລືອກ) ໃຫ້ 1 entry {item, askFront}
  function buildRoundFromEntry(entry, pool) {
    const correct = entry.item;
    let distractors = pickDistractors(correct.kr, pool);
    const allItems = levels.flatMap(l => l.items);
    while (distractors.length < 2) {
      const extra = allItems[Math.floor(Math.random() * allItems.length)];
      if (extra.kr !== correct.kr && !distractors.find(d => d.kr === extra.kr)) distractors.push(extra);
    }
    const options = [correct, ...distractors].sort(() => Math.random() - 0.5);
    return { correct, options, askFront: entry.askFront };
  }

  // ຫົວໃຈຂອງການແກ້ໄຂ: ແຕ່ລະລາຍການໃນລະດັບ (ປົກກະຕິ 4 ລາຍການ) ຈະຖືກນຳມາຖາມ "ພໍດີ 2 ເທື່ອ"
  // ຄັ້ງໜຶ່ງ = ໂຊວ໌ໂຕເກົາຫຼີ ຖາມຄຳຕອບລາວ, ອີກຄັ້ງ = ໂຊວ໌ຄຳລາວ ຖາມຄຳຕອບເກົາຫຼີ
  // ຈາກນັ້ນສະຫຼັບ (shuffle) ລຳດັບຂອງທັງ 8 ຮອບແບບສຸ່ມ (ບໍ່ຄາດເດົາໄດ້ວ່າລາຍການໃດມາກ່ອນ)
  function buildRoundsQueue(items) {
    let entries = [];
    items.forEach(it => {
      entries.push({ item: it, askFront: true });
      entries.push({ item: it, askFront: false });
    });
    entries = entries.sort(() => Math.random() - 0.5);
    return entries.map(e => buildRoundFromEntry(e, items));
  }

  function startQuiz(items) {
    finishingRef.current = false;
    const roundsQueue = buildRoundsQueue(items);
    const q = { items, roundsQueue, roundIndex: 0, wrong: 0, history: [] };
    setQuiz(q);
    setResult(null);
    setAnswered(null);
    setRound(roundsQueue[0]);
    setView('quiz');
  }

  function selectAnswer(opt) {
    if (answered || !round) return;
    setAnswered(opt.kr);
    const isCorrect = opt.kr === round.correct.kr;
    if (isCorrect) playCorrect(); else playWrong();

    const newHistory = [...quiz.history];
    newHistory[quiz.roundIndex] = isCorrect ? 'done' : 'wrong';
    const newWrong = quiz.wrong + (isCorrect ? 0 : 1);
    const newIndex = quiz.roundIndex + 1;
    const updatedQuiz = { ...quiz, roundIndex: newIndex, wrong: newWrong, history: newHistory };

    setTimeout(() => {
      setQuiz(updatedQuiz);
      setAnswered(null);

      if (newIndex >= updatedQuiz.roundsQueue.length) {
        setRound(null);
        if (!finishingRef.current) {
          finishingRef.current = true;
          finishLevel(updatedQuiz);
        }
      } else {
        setRound(updatedQuiz.roundsQueue[newIndex]);
      }
    }, 850);
  }

  async function finishLevel(finishedQuiz) {
    const wrong = finishedQuiz.wrong;
    const total = finishedQuiz.roundsQueue.length;
    let stars = 0;
    if (wrong === 0) stars = 3;
    else if (wrong === 1) stars = 2;
    else if (wrong <= 3) stars = 1;

    setResult({ stars, wrong, total });
    if (stars >= 1) playLevelWin(); else playLevelLose();

    setSaving(true);
    try {
      if (stars > (progress[currentLevel]?.stars || 0) || !progress[currentLevel]) {
        await saveProgress(user.id, moduleKey, currentLevel, stars);
      }
      const progressRes = await getProgress(user.id, moduleKey);
      const progMap = {};
      (progressRes.progress || []).forEach(p => {
        progMap[Number(p.level)] = { stars: Number(p.stars), unlocked: isUnlocked(p.unlocked) };
      });
      if (!progMap[1]) progMap[1] = { stars: 0, unlocked: true };
      setProgress(progMap);
    } catch (err) {
      console.error('saveProgress/getProgress error:', err);
    } finally {
      setSaving(false);
    }
  }

  function renderQuiz() {
    if (result) return renderResult();
    if (!round || !quiz) return <div className="screen-inner" style={{ alignItems: 'center', justifyContent: 'center', display: 'flex' }}>ກຳລັງໂຫຼດ...</div>;

    const cardText = round.askFront ? round.correct.kr : round.correct[config.answerField];
    const sizeCls = cardText.length > 10 ? 'tiny-text' : cardText.length > 2 ? 'small-text' : '';
    const totalRounds = quiz.roundsQueue.length;

    return (
      <div className="screen-inner">
        <div className="quiz-header">
          <div className="back-circle" onClick={() => setView('map')}>←</div>
          <div className="quiz-progress">
            {Array.from({ length: totalRounds }).map((_, i) => {
              let cls = 'quiz-dot';
              if (quiz.history[i] === 'done') cls += ' done';
              else if (quiz.history[i] === 'wrong') cls += ' wrong';
              else if (i === quiz.roundIndex) cls += ' current';
              return <div key={i} className={cls} />;
            })}
          </div>
        </div>
        <div className="quiz-level-tag">ລະດັບ {currentLevel}</div>

        <div className="quiz-body">
          <div className="quiz-prompt-label">
            {round.askFront ? `ເບິ່ງ${config.promptFront} ແລ້ວເລືອກ${config.promptBack}` : `ເບິ່ງ${config.promptBack} ແລ້ວເລືອກ${config.promptFront}`}
          </div>
          <div className={`quiz-card ${sizeCls}`}>{cardText}</div>
          <div className="quiz-options">
            {round.options.map((opt, i) => {
              const label = round.askFront ? opt[config.answerField] : opt.kr;
              let cls = 'quiz-opt' + (label.length > 12 ? ' opt-small' : '');
              if (answered) {
                if (opt.kr === round.correct.kr) cls += ' correct';
                else if (opt.kr === answered) cls += ' wrong';
              }
              return (
                <button key={i} className={cls} disabled={!!answered} onClick={() => selectAnswer(opt)}>
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  function renderResult() {
    const { stars, wrong, total } = result;
    const totalLevels = levels.length;
    const canGoNext = stars >= 1 && currentLevel < totalLevels;
    let title = 'ຍັງບໍ່ຜ່ານ';
    if (stars === 3) title = 'ຍອດຢ້ຽມ!';
    else if (stars === 2) title = 'ດີຫຼາຍ!';
    else if (stars === 1) title = 'ຜ່ານແລ້ວ!';

    return (
      <div className="screen-inner">
        <div className="result-overlay show">
          <div className="result-card">
            <div className="result-stars">
              {[1, 2, 3].map(n => <StarIcon key={n} filled={n <= stars} />)}
            </div>
            <div className="result-title">{title}</div>
            <div className="result-sub">
              ຕອບຜິດ {wrong}/{total} ຄັ້ງ
              {stars === 0 && ' — ຕ້ອງໄດ້ຢ່າງໜ້ອຍ 1 ດາວ ຈຶ່ງຈະຜ່ານ, ລອງໃໝ່ອີກຄັ້ງ!'}
              {saving && ' (ກຳລັງບັນທຶກ...)'}
            </div>
            <div className="result-buttons">
              <button className="btn-secondary" onClick={() => startQuiz(quiz.items)}>ຫຼີ້ນຄືນ</button>
              {canGoNext && (
                <button className="btn-primary" onClick={() => openPreview(currentLevel + 1)}>
                  ໄປລະດັບຕໍ່ໄປ
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'loading') return <div className="app-shell bg-lavender" style={{ padding: 40, textAlign: 'center' }}>ກຳລັງໂຫຼດ...</div>;

  const bgClass = view === 'map' ? 'bg-lavender' : view === 'preview' ? 'bg-mint' : 'bg-butter';

  return (
    <div className={`app-shell ${bgClass}`}>
      {view === 'map' && renderMap()}
      {view === 'preview' && renderPreview()}
      {view === 'quiz' && renderQuiz()}
    </div>
  );
}

export default LearnPage;