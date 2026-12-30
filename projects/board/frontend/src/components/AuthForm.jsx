import { useState } from 'react';
import { api } from '../api.js';

export default function AuthForm({ onAuth }) {
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      onAuth(await (registering ? api.register(form) : api.login(form)));
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <form className="card auth" onSubmit={submit}>
      <h2>{registering ? '註冊' : '登入'}</h2>
      {registering && (
        <label>
          名稱
          <input name="name" required maxLength={50} autoComplete="name" />
        </label>
      )}
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        密碼{registering && '（至少 8 個字元）'}
        <input
          name="password"
          type="password"
          required
          minLength={registering ? 8 : undefined}
          autoComplete={registering ? 'new-password' : 'current-password'}
        />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="primary" disabled={busy}>
        {registering ? '註冊' : '登入'}
      </button>
      <button
        type="button"
        className="link"
        onClick={() => {
          setRegistering(!registering);
          setError('');
        }}
      >
        {registering ? '已有帳號？登入' : '還沒有帳號？註冊'}
      </button>
    </form>
  );
}
