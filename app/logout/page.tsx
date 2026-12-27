'use client';

import { useEffect } from 'react';
import { signOut } from '@/lib/auth';

export default function LogoutPage() {
  useEffect(() => {
    signOut().then(() => {
      window.location.href = '/';
    });
  }, []);
  return (
    <div className="page">
      <div className="page-inner"><div className="card">正在退出…</div></div>
    </div>
  );
}
