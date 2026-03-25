import { useState, useEffect, useCallback } from 'react';

// Generate random math CAPTCHA
function generateCaptcha() {
  const a = Math.floor(Math.random() * 20) + 1;
  const b = Math.floor(Math.random() * 20) + 1;
  const ops = ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let answer;
  switch (op) {
    case '+': answer = a + b; break;
    case '-': answer = a - b; break;
    case '×': answer = a * b; break;
    default: answer = a + b;
  }
  return { question: `${a} ${op} ${b} = ?`, answer };
}

export default function Captcha({ onVerify }) {
  const [captcha, setCaptcha] = useState(generateCaptcha());
  const [input, setInput] = useState('');
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(() => {
    setCaptcha(generateCaptcha());
    setInput('');
    setVerified(false);
    setError('');
    onVerify && onVerify(false);
  }, [onVerify]);

  const handleVerify = () => {
    if (parseInt(input) === captcha.answer) {
      setVerified(true);
      setError('');
      onVerify && onVerify(true);
    } else {
      setError('Incorrect. Try again.');
      setVerified(false);
      onVerify && onVerify(false);
    }
  };

  return (
    <div className="glass-card" style={{ padding: '20px', maxWidth: 360 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <div style={{
          background: 'linear-gradient(135deg, #1e293b, #334155)',
          color: '#f59e0b',
          padding: '10px 20px',
          borderRadius: 10,
          fontFamily: 'monospace',
          fontSize: '1.3rem',
          fontWeight: 800,
          letterSpacing: 4,
          userSelect: 'none',
          textShadow: '0 0 8px rgba(245, 158, 11, 0.4)',
        }}>
          {captcha.question}
        </div>
        <button
          type="button"
          onClick={refresh}
          style={{
            background: 'none', border: '2px solid var(--border)', borderRadius: 8,
            padding: '8px 12px', cursor: 'pointer', color: 'var(--text-secondary)',
            fontSize: '0.85rem', fontWeight: 600, transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.target.style.borderColor = 'var(--primary-light)'}
          onMouseLeave={e => e.target.style.borderColor = 'var(--border)'}
        >
          ↻ New
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <input
          type="number"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Your answer"
          className="input-field"
          style={{ flex: 1 }}
          disabled={verified}
        />
        <button
          type="button"
          onClick={handleVerify}
          className="btn-primary"
          disabled={verified || !input}
          style={{ padding: '10px 20px' }}
        >
          {verified ? '✓ Verified' : 'Verify'}
        </button>
      </div>

      {error && (
        <p style={{ color: 'var(--accent-red)', marginTop: 8, fontSize: '0.85rem', fontWeight: 600 }}>{error}</p>
      )}
      {verified && (
        <p style={{ color: 'var(--accent-green)', marginTop: 8, fontSize: '0.85rem', fontWeight: 600 }}>
          ✓ CAPTCHA verified successfully
        </p>
      )}
    </div>
  );
}
