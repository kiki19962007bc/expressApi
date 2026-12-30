const TOKEN_KEY = 'board.token';

let onSessionExpired = () => {};

export const session = {
  get token() {
    return localStorage.getItem(TOKEN_KEY);
  },
  save: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
  onExpired: (callback) => {
    onSessionExpired = callback;
  },
};

async function request(method, path, body) {
  const token = session.token;
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('無法連線到伺服器');
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (response.ok) return data;

  if (response.status === 401 && token) {
    session.clear();
    onSessionExpired();
    throw new Error('登入已過期，請重新登入');
  }
  throw new Error(data?.message || `伺服器發生錯誤（${response.status}）`);
}

export const api = {
  register: (form) => request('POST', '/auth/register', form),
  login: (form) => request('POST', '/auth/login', form),
  me: () => request('GET', '/auth/me'),

  feeds: (mine, before) =>
    request('GET', `/feeds${mine ? '/mine' : ''}${before ? `?before=${before}` : ''}`),
  addFeed: (content) => request('POST', '/feeds', { content }),
  editFeed: (id, content) => request('PUT', `/feeds/${id}`, { content }),
  deleteFeed: (id) => request('DELETE', `/feeds/${id}`),

  comments: (feedId) => request('GET', `/feeds/${feedId}/comments`),
  addComment: (feedId, content) => request('POST', `/feeds/${feedId}/comments`, { content }),
  editComment: (id, content) => request('PUT', `/comments/${id}`, { content }),
  deleteComment: (id) => request('DELETE', `/comments/${id}`),
};
