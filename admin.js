(function () {
  const $ = id => document.getElementById(id);
  const form = $('aform');
  let products = [];
  const msg = t => { $('amsg').textContent = t; };
  const view = admin => { $('alogin').hidden = admin; $('apanel').hidden = !admin; };

  async function api(url, method = 'GET', body) {
    const r = await fetch(url, { method, headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
    const data = await r.json().catch(() => null);
    if (!r.ok || !data) {
      if (r.status === 401) view(false);
      throw new Error(data?.error || 'Server not reachable. The admin panel works once deployed on Vercel.');
    }
    return data;
  }
  async function refresh() {
    products = await window.loadProducts().catch(() => { throw new Error('Could not load products. Check the database.'); });
    $('alist').replaceChildren(...products.map(p => {
      const row = document.createElement('div');
      row.className = 'arow';
      const label = document.createElement('span');
      label.textContent = `${p.name} (Rs ${p.price.toLocaleString('en-US')})`;
      row.append(label);
      for (const [text, fn] of [['Edit', () => edit(p)], ['Delete', () => remove(p)]]) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'chip'; b.textContent = text; b.onclick = fn;
        row.append(b);
      }
      return row;
    }));
  }
  function edit(p) {
    form.reset();
    for (const k of ['id', 'name', 'cat', 'price', 'desc']) form.elements[k].value = p[k];
    $('atitle').textContent = 'Edit product (leave photo empty to keep it)';
    $('admin').scrollTop = 0;
  }
  function remove(p) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    run(async () => { await api('/api/products?id=' + p.id, 'DELETE'); form.reset(); await refresh(); msg('Product deleted.'); });
  }
  // Fit the photo inside 800x800 and save as JPEG so uploads stay small
  async function shrink(file) {
    const bmp = await createImageBitmap(file);
    const s = Math.min(1, 800 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.82);
  }
  async function run(fn) {
    msg('Working…');
    try { await fn(); } catch (e) { msg(e.message); }
  }

  $('adminbtn').onclick = () => {
    $('admin').showModal();
    run(async () => {
      const { admin } = await api('/api/login');
      view(admin); if (admin) await refresh(); msg('');
    });
  };
  $('aclose').onclick = () => $('admin').close();
  $('alogin').onsubmit = e => {
    e.preventDefault();
    run(async () => {
      await api('/api/login', 'POST', { password: e.target.elements.password.value });
      e.target.reset(); view(true); await refresh(); msg('');
    });
  };
  $('alogout').onclick = () => run(async () => { await api('/api/login', 'DELETE'); view(false); msg('Logged out.'); });
  form.onreset = () => { form.elements.id.value = ''; $('atitle').textContent = 'Add product'; };
  form.onsubmit = e => {
    e.preventDefault();
    const button = e.submitter;
    button.disabled = true;
    run(async () => {
      const f = form.elements, id = f.id.value, file = f.photo.files[0];
      if (!id && !file) throw new Error('Choose a photo.');
      await api('/api/products' + (id ? '?id=' + id : ''), id ? 'PUT' : 'POST', {
        name: f.name.value, cat: f.cat.value, price: Number(f.price.value), desc: f.desc.value,
        img: file ? await shrink(file) : null
      });
      form.reset(); await refresh(); msg('Product saved.');
    }).finally(() => { button.disabled = false; });
  };
})();
