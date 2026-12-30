import { useEffect, useState } from 'react';
import { api } from '../api.js';
import ContentForm from './ContentForm.jsx';
import Post from './Post.jsx';

export default function Comments({ feedId, user, onCountChange }) {
  const [comments, setComments] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .comments(feedId)
      .then((list) => active && setComments(list))
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [feedId]);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!comments) return <p className="muted">載入中…</p>;

  return (
    <div className="comments">
      {comments.map((comment) => (
        <Post
          key={comment.id}
          post={comment}
          canEdit={user?.id === comment.authorId}
          onEdit={async (content) => {
            const updated = await api.editComment(comment.id, content);
            setComments((list) => list.map((c) => (c.id === updated.id ? updated : c)));
          }}
          onDelete={async () => {
            await api.deleteComment(comment.id);
            setComments((list) => list.filter((c) => c.id !== comment.id));
            onCountChange(-1);
          }}
        />
      ))}
      {comments.length === 0 && <p className="muted">還沒有留言</p>}
      {user ? (
        <ContentForm
          label="寫下留言…"
          submitText="留言"
          rows={2}
          onSubmit={async (content) => {
            const created = await api.addComment(feedId, content);
            setComments((list) => [...list, created]);
            onCountChange(1);
          }}
        />
      ) : (
        <p className="muted">登入後即可留言</p>
      )}
    </div>
  );
}
