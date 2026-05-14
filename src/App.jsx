import React, { useState, useEffect, useRef } from 'react';
import { buildVariants, score, grade, fmtTime } from './utils/examLogic';
import ScoreRing from './components/ScoreRing';
import questionsData from './data/questions.json';
import './index.css';

const EXAM_DURATION = 60 * 60; // 60 minutes

/* ═══════════════════════════════════════════
   HOME PAGE — variant selection grid
═══════════════════════════════════════════ */
function HomePage({ onStart }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 20px' }}>
      <div className="anim-fadeup" style={{ textAlign: 'center', marginBottom: 56 }}>
        <div className="badge badge-purple" style={{ marginBottom: 20 }}>
          ✦ ПМ04 · 360 вопросов · 9 вариантов
        </div>
        <h1 style={{ fontSize: 'clamp(2.2rem,5vw,3.8rem)', fontWeight: 800, lineHeight: 1.1, marginBottom: 18 }}>
          Экзаменационная<br /><span className="grad">Система</span>
        </h1>
        <p style={{ color: 'var(--muted)', maxWidth: 520, margin: '0 auto', lineHeight: 1.7 }}>
          360 вопросов из 9 оригинальных вариантов перемешиваются при каждом обновлении.
          После каждого ответа сразу видно — верно или нет.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(210px,1fr))', gap: 14, maxWidth: 850, width: '100%' }}>
        {Array.from({ length: 9 }, (_, i) => (
          <button key={i}
            className={`glass anim-fadeup delay-${Math.min(i + 1, 9)}`}
            onClick={() => onStart(i)}
            style={{ border: '1px solid var(--border)', borderRadius: 20, padding: '26px 22px', textAlign: 'left', cursor: 'pointer', background: 'var(--surface)', transition: 'border-color .25s,transform .25s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,.5)'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = ''; }}
          >
            <div style={{ fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 8 }}>Вариант</div>
            <div style={{ fontSize: '2.8rem', fontFamily: 'Outfit,sans-serif', fontWeight: 800, lineHeight: 1 }} className="grad">{i + 1}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.8rem', marginTop: 8 }}>40 вопросов · 60 мин</div>
            <div style={{ marginTop: 12, color: '#818cf8', fontSize: '0.83rem', fontWeight: 600 }}>
              Начать →
            </div>
          </button>
        ))}
      </div>

      <p className="anim-fadeup delay-9" style={{ marginTop: 36, color: 'var(--muted)', fontSize: '0.78rem' }}>
        ↻ Обновите страницу — вопросы перемешаются заново
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════════
   EXAM PAGE — question + instant feedback
═══════════════════════════════════════════ */
function ExamPage({ variant, variantIndex, onFinish, onExit }) {
  const [current, setCurrent]       = useState(0);
  const [selected, setSelected]     = useState(null);   // option key chosen this round
  const [revealed, setRevealed]     = useState(false);  // feedback shown?
  const [answers, setAnswers]       = useState({});     // { qIdx: chosenKey }
  const [timeLeft, setTimeLeft]     = useState(EXAM_DURATION);
  const [animDir, setAnimDir]       = useState('right');
  const [animKey, setAnimKey]       = useState(0);
  const timerRef = useRef(null);

  const q        = variant[current];
  const correct  = q.answer;
  const answered = Object.keys(answers).length;
  const timerWarn = timeLeft < 300;

  /* timer */
  useEffect(() => {
    timerRef.current = setInterval(() =>
      setTimeLeft(t => { if (t <= 1) { clearInterval(timerRef.current); handleFinish(); return 0; } return t - 1; }),
    1000);
    return () => clearInterval(timerRef.current);
  }, []); // eslint-disable-line

  /* choose an option (only before revealing) */
  const handleChoose = (key) => {
    if (revealed) return;
    setSelected(key);
  };

  /* "Проверить" button — reveal feedback */
  const handleCheck = () => {
    if (!selected) return;
    setAnswers(prev => ({ ...prev, [current]: selected }));
    setRevealed(true);
  };

  /* "Далее / Завершить" — move to next question */
  const handleNext = () => {
    if (current < 39) {
      setAnimDir('right');
      setAnimKey(k => k + 1);
      setCurrent(c => c + 1);
      setSelected(null);
      setRevealed(false);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    clearInterval(timerRef.current);
    // record unanswered as skipped
    const finalAnswers = { ...answers };
    onFinish(finalAnswers);
  };

  /* option style helper */
  const optStyle = (key) => {
    const base = {
      display: 'flex', alignItems: 'flex-start', gap: 14,
      padding: '16px 18px', borderRadius: 14, cursor: revealed ? 'default' : 'pointer',
      border: '2px solid var(--border)', background: 'var(--surface)',
      textAlign: 'left', transition: 'all .2s ease', width: '100%',
    };
    if (!revealed) {
      if (selected === key) {
        return { ...base, borderColor: '#6366f1', background: 'rgba(99,102,241,.1)' };
      }
      return base;
    }
    // revealed state
    if (key === correct) {
      return { ...base, borderColor: '#10b981', background: 'rgba(16,185,129,.1)', cursor: 'default' };
    }
    if (key === selected && selected !== correct) {
      return { ...base, borderColor: '#f43f5e', background: 'rgba(244,63,94,.08)', cursor: 'default' };
    }
    return { ...base, opacity: 0.4, cursor: 'default' };
  };

  const dotStyle = (key, isCorrect, isSelected) => {
    const base = { minWidth: 34, height: 34, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.88rem', flexShrink: 0, transition: 'all .2s' };
    if (!revealed) {
      return { ...base, background: selected === key ? '#6366f1' : 'rgba(255,255,255,.06)', color: selected === key ? '#fff' : 'var(--muted)', border: `1px solid ${selected === key ? '#6366f1' : 'rgba(255,255,255,.1)'}` };
    }
    if (isCorrect)                     return { ...base, background: '#10b981', color: '#fff', border: '1px solid #10b981' };
    if (isSelected && !isCorrect)      return { ...base, background: '#f43f5e', color: '#fff', border: '1px solid #f43f5e' };
    return { ...base, background: 'rgba(255,255,255,.04)', color: 'var(--muted)', border: '1px solid rgba(255,255,255,.08)' };
  };

  const labelStyle = (key) => {
    if (!revealed) return { color: selected === key ? '#e2e8f0' : '#94a3b8', lineHeight: 1.6, paddingTop: 6, fontSize: '0.93rem' };
    if (key === correct)                      return { color: '#6ee7b7', lineHeight: 1.6, paddingTop: 6, fontSize: '0.93rem', fontWeight: 600 };
    if (key === selected && selected !== correct) return { color: '#fda4af', lineHeight: 1.6, paddingTop: 6, fontSize: '0.93rem' };
    return { color: 'rgba(148,163,184,.35)', lineHeight: 1.6, paddingTop: 6, fontSize: '0.93rem' };
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* ── top bar ── */}
      <div style={{ position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', background: 'rgba(7,7,15,.9)', borderBottom: '1px solid var(--border)', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', gap: 16 }}>
        <button className="btn btn-ghost" onClick={onExit} style={{ padding: '6px 14px', fontSize: '0.8rem' }}>← Выйти</button>
        <span style={{ color: 'var(--muted)', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
          <b style={{ color: '#818cf8' }}>Вариант {variantIndex + 1}</b> · {answered}/40 отвечено
        </span>

        {/* progress bar */}
        <div style={{ flex: 1, height: 5, background: 'rgba(255,255,255,.07)', borderRadius: 3, overflow: 'hidden' }}>
          <div style={{ width: `${((current + 1) / 40) * 100}%`, height: '100%', background: 'linear-gradient(90deg,#6366f1,#a855f7)', transition: 'width .35s', borderRadius: 3 }} />
        </div>

        {/* timer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: timerWarn ? 'rgba(244,63,94,.12)' : 'rgba(255,255,255,.05)', border: `1px solid ${timerWarn ? 'rgba(244,63,94,.4)' : 'var(--border)'}`, borderRadius: 9, padding: '5px 12px', fontFamily: 'Outfit,sans-serif', fontWeight: 700, fontSize: '0.95rem', color: timerWarn ? '#f87171' : 'var(--text)', animation: timerWarn ? 'pulse 2s infinite' : 'none', whiteSpace: 'nowrap' }}>
          ⏱ {fmtTime(timeLeft)}
        </div>
      </div>

      {/* ── question ── */}
      <div style={{ flex: 1, maxWidth: 760, width: '100%', margin: '0 auto', padding: '40px 20px 120px' }}>

        {/* meta */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 22, flexWrap: 'wrap' }}>
          <span style={{ background: 'rgba(99,102,241,.15)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,.3)', borderRadius: 7, padding: '3px 11px', fontSize: '0.78rem', fontWeight: 700 }}>
            {current + 1} / 40
          </span>
          <span style={{ background: 'rgba(255,255,255,.05)', color: 'var(--muted)', borderRadius: 7, padding: '3px 11px', fontSize: '0.78rem' }}>
            Ориг. вариант {q.variant} · вопрос {q.number}
          </span>
        </div>

        {/* question text */}
        <div key={animKey} className={animDir === 'right' ? 'anim-slider' : 'anim-slidel'}>
          <h2 style={{ fontSize: 'clamp(1.05rem,2.8vw,1.35rem)', fontWeight: 600, lineHeight: 1.6, marginBottom: 28, color: '#e2e8f0' }}>
            {q.question}
          </h2>

          {/* options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {Object.entries(q.options).map(([key, val]) => {
              const isCorrect  = key === correct;
              const isSelected = key === selected;
              return (
                <button key={key} onClick={() => handleChoose(key)} style={optStyle(key)}>
                  <div style={dotStyle(key, revealed && isCorrect, revealed && isSelected)}>
                    {revealed && isCorrect ? '✓' : revealed && isSelected && !isCorrect ? '✗' : key}
                  </div>
                  <span style={labelStyle(key)}>{val}</span>
                  {/* right-side label when revealed */}
                  {revealed && isCorrect && (
                    <span style={{ marginLeft: 'auto', paddingLeft: 10, flexShrink: 0, color: '#10b981', fontSize: '0.78rem', fontWeight: 700, whiteSpace: 'nowrap', paddingTop: 6 }}>
                      Верный ✓
                    </span>
                  )}
                  {revealed && isSelected && !isCorrect && (
                    <span style={{ marginLeft: 'auto', paddingLeft: 10, flexShrink: 0, color: '#f43f5e', fontSize: '0.78rem', fontWeight: 700, whiteSpace: 'nowrap', paddingTop: 6 }}>
                      Ваш ответ
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* feedback banner */}
          {revealed && (
            <div className="anim-fadeup" style={{
              marginTop: 20, padding: '14px 18px', borderRadius: 12,
              background: selected === correct ? 'rgba(16,185,129,.1)' : 'rgba(244,63,94,.08)',
              border: `1px solid ${selected === correct ? 'rgba(16,185,129,.35)' : 'rgba(244,63,94,.3)'}`,
              display: 'flex', alignItems: 'center', gap: 12
            }}>
              <span style={{ fontSize: '1.4rem' }}>{selected === correct ? '🎉' : '❌'}</span>
              <div>
                {selected === correct
                  ? <span style={{ color: '#6ee7b7', fontWeight: 600 }}>Верно! Отличная работа.</span>
                  : <>
                      <span style={{ color: '#fda4af', fontWeight: 600 }}>Неверно.</span>
                      <span style={{ color: 'var(--muted)' }}> Правильный ответ: </span>
                      <span style={{ color: '#6ee7b7', fontWeight: 700 }}>{correct}) {q.options[correct]}</span>
                    </>
                }
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── bottom nav ── */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', background: 'rgba(7,7,15,.92)', borderTop: '1px solid var(--border)', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        {/* question dots */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', maxWidth: 280 }}>
          {variant.map((_, i) => {
            const ans = answers[i];
            const isOk = ans && variant[i].answer === ans;
            return (
              <div key={i} style={{
                width: 9, height: 9, borderRadius: '50%',
                background: i === current ? '#6366f1' : ans ? (isOk ? '#10b981' : '#f43f5e') : 'rgba(255,255,255,.12)',
                transform: i === current ? 'scale(1.5)' : 'scale(1)',
                transition: 'all .2s',
              }} title={`Вопрос ${i + 1}`} />
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {!revealed ? (
            /* before reveal — show "Проверить" */
            <button className="btn btn-primary" onClick={handleCheck} disabled={!selected}
              style={{ opacity: selected ? 1 : 0.45, cursor: selected ? 'pointer' : 'not-allowed' }}>
              Проверить ✓
            </button>
          ) : (
            /* after reveal — show "Далее" or "Завершить" */
            <button className="btn btn-primary" onClick={handleNext}
              style={{ background: current === 39 ? 'linear-gradient(135deg,#10b981,#059669)' : undefined }}>
              {current === 39 ? '✓ Завершить' : 'Далее →'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   RESULTS PAGE
═══════════════════════════════════════════ */
function ResultsPage({ variant, variantIndex, answers, onHome, onRetry }) {
  const result = score(variant, answers);
  const g      = grade(result.points);
  const passed = result.points >= 50;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '56px 20px 80px' }}>
      {/* header */}
      <div className="anim-scalein" style={{ textAlign: 'center', marginBottom: 40 }}>
        <div className="badge badge-purple" style={{ marginBottom: 16 }}>Результаты · Вариант {variantIndex + 1}</div>
        <h1 style={{ fontSize: 'clamp(1.8rem,5vw,3rem)', fontWeight: 800, marginBottom: 10 }}>
          {passed ? '🎉 Тест пройден!' : '📚 Не зачёт'}
        </h1>
        <p style={{ color: 'var(--muted)' }}>{result.correct} из 40 вопросов верно</p>
      </div>

      {/* ring */}
      <div className="anim-scalein delay-1" style={{ position: 'relative', marginBottom: 40 }}>
        <ScoreRing percent={result.percent} size={188} stroke={14} color={passed ? '#10b981' : '#f43f5e'} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: '2.4rem', fontWeight: 800, fontFamily: 'Outfit,sans-serif', color: passed ? '#10b981' : '#f43f5e' }}>{result.percent}%</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{result.correct}/40</div>
        </div>
      </div>

      {/* stat cards */}
      <div className="anim-fadeup delay-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, maxWidth: 520, width: '100%', marginBottom: 36 }}>
        {[
          { label: 'Баллы',  val: `${result.points.toFixed(1)}`, sub: 'из 100' },
          { label: 'Оценка', val: g.letter,                      sub: `GPA ${g.gpa}` },
          { label: 'Статус', val: g.label,                       sub: passed ? '✓' : '✗', color: passed ? '#10b981' : '#f43f5e' },
        ].map(({ label, val, sub, color }) => (
          <div key={label} className="glass" style={{ padding: '22px 14px', textAlign: 'center' }}>
            <div style={{ color: 'var(--muted)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'Outfit,sans-serif', color: color || 'var(--text)' }}>{val}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.72rem', marginTop: 4 }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* answer review */}
      <div className="anim-fadeup delay-3" style={{ maxWidth: 700, width: '100%', marginBottom: 36 }}>
        <h3 style={{ marginBottom: 14, color: 'var(--muted)', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '.07em' }}>
          Разбор всех ответов
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 460, overflowY: 'auto', paddingRight: 4 }}>
          {variant.map((q, i) => {
            const sel  = answers[i];
            const ok   = sel === q.answer;
            const skip = !sel;
            return (
              <div key={i} className="glass" style={{
                padding: '14px 16px',
                borderLeft: `3px solid ${skip ? '#64748b' : ok ? '#10b981' : '#f43f5e'}`,
                borderRadius: 14, borderTopLeftRadius: 3, borderBottomLeftRadius: 3,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: 4 }}>
                      #{i + 1} · Вар.{q.variant} Q{q.number}
                    </div>
                    <div style={{ fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.5 }}>{q.question}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-end', flexShrink: 0, fontSize: '0.78rem' }}>
                    {skip
                      ? <span style={{ color: 'var(--muted)', background: 'rgba(255,255,255,.05)', padding: '2px 8px', borderRadius: 5 }}>Пропущен</span>
                      : <span style={{ background: ok ? 'rgba(16,185,129,.15)' : 'rgba(244,63,94,.15)', color: ok ? '#6ee7b7' : '#fda4af', border: `1px solid ${ok ? 'rgba(16,185,129,.3)' : 'rgba(244,63,94,.3)'}`, padding: '2px 9px', borderRadius: 5 }}>
                          Ваш: {sel} {ok ? '✓' : '✗'}
                        </span>
                    }
                    {!ok && !skip && (
                      <span style={{ background: 'rgba(16,185,129,.1)', color: '#6ee7b7', border: '1px solid rgba(16,185,129,.25)', padding: '2px 9px', borderRadius: 5 }}>
                        Верно: {q.answer}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* actions */}
      <div className="anim-fadeup delay-4" style={{ display: 'flex', gap: 12 }}>
        <button className="btn btn-ghost" onClick={onHome}>← Главная</button>
        <button className="btn btn-primary" onClick={onRetry}>↺ Пройти снова</button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   ROOT APP
═══════════════════════════════════════════ */
export default function App() {
  const [variants, setVariants]         = useState(() => buildVariants(questionsData));
  const [page, setPage]                 = useState('home');
  const [variantIndex, setVariantIndex] = useState(0);
  const [finalAnswers, setFinalAnswers] = useState({});

  const handleStart = (idx) => { setVariantIndex(idx); setPage('exam'); };
  const handleFinish = (ans) => { setFinalAnswers(ans); setPage('results'); };
  const handleHome   = () => { setVariants(buildVariants(questionsData)); setPage('home'); };
  const handleRetry  = () => { setPage('exam'); };

  if (page === 'exam') {
    return (
      <ExamPage
        variant={variants[variantIndex]}
        variantIndex={variantIndex}
        onFinish={handleFinish}
        onExit={handleHome}
      />
    );
  }
  if (page === 'results') {
    return (
      <ResultsPage
        variant={variants[variantIndex]}
        variantIndex={variantIndex}
        answers={finalAnswers}
        onHome={handleHome}
        onRetry={handleRetry}
      />
    );
  }
  return <HomePage onStart={handleStart} />;
}
