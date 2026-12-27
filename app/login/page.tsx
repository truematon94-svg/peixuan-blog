'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const r = await signIn(email, password);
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
            <span className="path-badge">/login</span>
            <h1>管理员登录</h1>
            <div className="sub">这是站主的管理入口。登录后可写文章、编辑和管理留言。</div>
          </div>
          <form onSubmit={onSubmit}>
            <div className="form-field">
              <label htmlFor="email">邮箱</label>
              <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required autoFocus />
            </div>
            <div className="form-field">
              <label htmlFor="password">密码</label>
              <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            {error ? <div className="gb-note" style={{ color: '#e11', marginBottom: '12px' }}>{error}</div> : null}
            <div className="actions" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? '登录中…' : '登录'}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
