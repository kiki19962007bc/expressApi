import { useCallback, useEffect, useState } from 'react';

const KEY = 'shop.cart';
const MAX_QUANTITY = 99;
const money = (n) => `$${n.toLocaleString('zh-TW')}`;

async function request(path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, body && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('無法連線到伺服器');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || `伺服器發生錯誤（${response.status}）`);
  return data;
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

export default function App() {
  const [products, setProducts] = useState(null);
  const [cart, setCart] = useState(loadCart); // { 商品 id: 數量 }
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(
    () => request('/products').then(setProducts).catch((e) => setError(e.message)),
    [],
  );
  useEffect(() => {
    refresh();
  }, [refresh]);
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(cart)), [cart]);

  const lines = (products ?? [])
    .filter((p) => cart[p.id])
    .map((p) => ({ ...p, quantity: cart[p.id] }));
  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const short = lines.some((l) => l.quantity > l.stock);

  function setQuantity(id, quantity) {
    setCart(({ [id]: _, ...rest }) => (quantity > 0 ? { ...rest, [id]: quantity } : rest));
  }

  async function checkout(event) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      const placed = await request('/orders', {
        ...form,
        items: lines.map((l) => ({ productId: l.id, quantity: l.quantity })),
      });
      setOrder(placed);
      setCart({});
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      refresh();
    }
  }

  if (order) {
    return (
      <main>
        <h1>訂單已成立</h1>
        <section className="card">
          <p className="muted">訂單編號</p>
          <p className="grow order-id">{order.id}</p>
          <ul>
            {order.lines.map((l) => (
              <li className="row" key={l.productId}>
                <span className="grow">{l.name} × {l.quantity}</span>
                <span className="num">{money(l.price * l.quantity)}</span>
              </li>
            ))}
            <li className="row"><strong className="grow">總計</strong><strong className="num">{money(order.total)}</strong></li>
          </ul>
          <p>寄送至：{order.customerName}，{order.address}</p>
        </section>
        <div><button className="primary" onClick={() => setOrder(null)}>繼續購物</button></div>
      </main>
    );
  }

  return (
    <main>
      <div>
        <h1>購物車</h1>
        <p className="muted">示範商店，不會實際收款或出貨。</p>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!products && !error && <p className="muted">載入中…</p>}

      {products && (
        <section className="products" aria-label="商品">
          {products.map((p) => {
            const inCart = cart[p.id] ?? 0;
            return (
              <article className="card product" key={p.id}>
                <h2>{p.name}</h2>
                <p className="muted">{p.description}</p>
                <div className="head">
                  <div>
                    <strong className="num">{money(p.price)}</strong>
                    <div className="muted">{p.stock ? `庫存 ${p.stock}` : '已售完'}</div>
                  </div>
                  <button disabled={inCart >= Math.min(p.stock, MAX_QUANTITY)} onClick={() => setQuantity(p.id, inCart + 1)}>
                    加入{inCart > 0 && `（${inCart}）`}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {products && (
        <section className="card">
          <h2>結帳</h2>
          {lines.length === 0 ? (
            <p className="muted">還沒有加入商品</p>
          ) : (
            <>
              <ul>
                {lines.map((l) => (
                  <li className="row line" key={l.id}>
                    <div className="grow">
                      {l.name}
                      {l.quantity > l.stock && <div className="error">庫存只剩 {l.stock}</div>}
                    </div>
                    <div className="stepper">
                      <button aria-label={`減少${l.name}`} onClick={() => setQuantity(l.id, l.quantity - 1)}>−</button>
                      <span className="num">{l.quantity}</span>
                      <button aria-label={`增加${l.name}`} disabled={l.quantity >= Math.min(l.stock, MAX_QUANTITY)} onClick={() => setQuantity(l.id, l.quantity + 1)}>+</button>
                    </div>
                    <span className="num subtotal">{money(l.price * l.quantity)}</span>
                  </li>
                ))}
                <li className="row"><strong className="grow">總計</strong><strong className="num">{money(total)}</strong></li>
              </ul>
              <form className="fields" onSubmit={checkout}>
                <label>收件人
                  <input name="customerName" required maxLength={50} autoComplete="name" />
                </label>
                <label>地址
                  <input name="address" required maxLength={200} autoComplete="street-address" />
                </label>
                <div><button className="primary" disabled={busy || short}>送出訂單</button></div>
              </form>
            </>
          )}
        </section>
      )}
    </main>
  );
}
