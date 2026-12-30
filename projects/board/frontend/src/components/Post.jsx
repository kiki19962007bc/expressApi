import { useState } from 'react';
import ContentForm from './ContentForm.jsx';

const dateFormat = new Intl.DateTimeFormat('zh-TW', { dateStyle: 'medium', timeStyle: 'short' });

/** 文章與留言共用的顯示區塊，作者本人可編輯、刪除。 */
export default function Post({ post, canEdit, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  async function remove() {
    if (!window.confirm('確定要刪除嗎？')) return;
    setError('');
    try {
      await onDelete();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="post">
      <div className="meta">
        <strong>{post.authorName}</strong>
        <time dateTime={post.createdAt}>{dateFormat.format(new Date(post.createdAt))}</time>
        {canEdit && !editing && (
          <span className="tools">
            <button className="link" onClick={() => setEditing(true)}>編輯</button>
            <button className="link danger" onClick={remove}>刪除</button>
          </span>
        )}
      </div>
      {editing ? (
        <ContentForm
          label="編輯內容"
          submitText="儲存"
          initial={post.content}
          onCancel={() => setEditing(false)}
          onSubmit={async (content) => {
            await onEdit(content);
            setEditing(false);
          }}
        />
      ) : (
        <p className="content">{post.content}</p>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
