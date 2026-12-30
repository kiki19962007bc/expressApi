import { useState } from 'react';

/** 新增與編輯共用的輸入框；onSubmit 失敗時保留內容並顯示錯誤。 */
export default function ContentForm({ label, submitText, initial = '', rows = 3, onSubmit, onCancel }) {
  const [content, setContent] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit(content);
      setContent('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="content-form" onSubmit={submit}>
      <textarea
        aria-label={label}
        placeholder={label}
        rows={rows}
        maxLength={1000}
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        {onCancel && (
          <button type="button" onClick={onCancel}>
            取消
          </button>
        )}
        <button className="primary" disabled={busy || !content.trim()}>
          {submitText}
        </button>
      </div>
    </form>
  );
}
