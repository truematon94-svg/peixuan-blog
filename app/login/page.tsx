'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn, signUp } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const r = mode === 'login' ? await signIn(email, password) : await signUp(email, password);
    setLoading(false);
    if (r.ok) {
      router.push('/');
      router.refresh();
    } else {
      setError(r.error || '出错了');
    }
  }

  return (
    <div className="page">
      <div className="page-inner narrow">
        <div className="card form-card">
          <div className="page-head">
            <h1>{mode === 'login' ? '登录' : '注册'}</h1>
            <div className="sub">登录后可写文章、编辑自己的文章。</div>
          </div>
          <form onSubmit={onSubmit}>
            <div className="form-field">
              <label htmlFor="email">邮箱</label>
              <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div className="form-field">
              <label htmlFor="password">密码</label>
              <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            {error ? <div className="gb-note" style={{ color: '#e11', marginBottom: '12px' }}>{error}</div> : null}
            <div className="actions" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? '处理中…' : mode === 'login' ? '登录' : '注册'}</button>
              <span className="gb-note">
                <a style={{ color: 'var(--accent)', cursor: 'pointer' }} onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
                  {mode === 'login' ? '没有账号？去注册' : '已有账号？去登录'}
                </a>
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
