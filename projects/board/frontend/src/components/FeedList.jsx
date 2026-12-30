import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Comments from './Comments.jsx';
import ContentForm from './ContentForm.jsx';
import Post from './Post.jsx';

export default function FeedList({ mine, user }) {
  const [feeds, setFeeds] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .feeds(mine)
      .then((page) => {
        if (!active) return;
        setFeeds(page.items);
        setHasMore(page.hasMore);
      })
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [mine]);

  async function loadMore() {
    setLoadingMore(true);
    setError('');
    try {
      const page = await api.feeds(mine, feeds.at(-1)?.id);
      setFeeds((list) => [...list, ...page.items]);
      setHasMore(page.hasMore);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingMore(false);
    }
  }

  const changeCount = (id, delta) =>
    setFeeds((list) =>
      list.map((f) => (f.id === id ? { ...f, commentCount: f.commentCount + delta } : f)),
    );

  return (
    <>
      {user && feeds && (
        <section className="card">
          <ContentForm
            label="在想什麼？"
            submitText="發佈"
            onSubmit={async (content) => {
              const created = await api.addFeed(content);
              setFeeds((list) => [created, ...list]);
            }}
          />
        </section>
      )}
      {!feeds && !error && <p className="muted">載入中…</p>}
      {feeds?.length === 0 && <p className="muted">還沒有文章</p>}
      {feeds?.map((feed) => (
        <article className="card" key={feed.id}>
          <Post
            post={feed}
            canEdit={user?.id === feed.authorId}
            onEdit={async (content) => {
              const updated = await api.editFeed(feed.id, content);
              setFeeds((list) => list.map((f) => (f.id === updated.id ? updated : f)));
            }}
            onDelete={async () => {
              await api.deleteFeed(feed.id);
              setFeeds((list) => list.filter((f) => f.id !== feed.id));
            }}
          />
          <button
            className="link"
            aria-expanded={openId === feed.id}
            onClick={() => setOpenId(openId === feed.id ? null : feed.id)}
          >
            留言（{feed.commentCount}）
          </button>
          {openId === feed.id && (
            <Comments
              feedId={feed.id}
              user={user}
              onCountChange={(delta) => changeCount(feed.id, delta)}
            />
          )}
        </article>
      ))}
      {error && <p className="error" role="alert">{error}</p>}
      {hasMore && (
        <button className="more" onClick={loadMore} disabled={loadingMore}>
          載入更多
        </button>
      )}
    </>
  );
}
