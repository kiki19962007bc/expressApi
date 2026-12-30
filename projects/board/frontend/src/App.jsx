import { useEffect, useState } from 'react';
import { api, session } from './api.js';
import AuthForm from './components/AuthForm.jsx';
import FeedList from './components/FeedList.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!session.token);
  const [view, setView] = useState('all'); // all | mine | auth
  const [notice, setNotice] = useState('');

  useEffect(() => {
    session.onExpired(() => {
      setUser(null);
      setView('auth');
      setNotice('登入已過期，請重新登入');
    });
    if (session.token) {
      api
        .me()
        .then(setUser)
        .catch((e) => setNotice(e.message))
        .finally(() => setReady(true));
    }
  }, []);

  function show(next) {
    setNotice('');
    setView(next);
  }

  function handleAuth({ token, user }) {
    session.save(token);
    setUser(user);
    show('all');
  }

  function logout() {
    session.clear();
    setUser(null);
    show('all');
  }

  return (
    <>
      <header>
        <div className="bar">
          <h1>留言板</h1>
          <nav>
            <button className="link" aria-current={view === 'all'} onClick={() => show('all')}>
              所有文章
            </button>
            {user && (
              <button className="link" aria-current={view === 'mine'} onClick={() => show('mine')}>
                我的文章
              </button>
            )}
          </nav>
          {user ? (
            <div className="account">
              <span>{user.name}</span>
              <button onClick={logout}>登出</button>
            </div>
          ) : (
            ready && <button onClick={() => show('auth')}>登入／註冊</button>
          )}
        </div>
      </header>
      <main>
        {notice && <p className="error" role="alert">{notice}</p>}
        {ready &&
          (view === 'auth' ? (
            <AuthForm onAuth={handleAuth} />
          ) : (
            <FeedList key={view} mine={view === 'mine'} user={user} />
          ))}
      </main>
    </>
  );
}
