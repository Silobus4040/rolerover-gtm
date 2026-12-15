(function () {
  const KEY = 'rr_run_history_v1';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let filterPlat = 'all';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  }
  function save(arr) {
    try { localStorage.setItem(KEY, JSON.stringify(arr.slice(0, 100))); } catch {}
  }

  function ensureUI() {
    if (!document.getElementById('rrHistNavBtn')) {
      const nav = document.querySelector('.sidebar-nav');
      if (nav) {
        const navBtn = document.createElement('button');
        navBtn.type = 'button';
        navBtn.className = 'sidebar-nav-item';
        navBtn.id = 'rrHistNavBtn';
        navBtn.style.marginTop = '8px';
        navBtn.style.borderTop = '1px solid rgba(255,255,255,0.06)';
        navBtn.innerHTML = '<span>&#128339;</span><span>Run History</span><span class="nav-count" id="rrHistNavCnt">0</span>';
        navBtn.onclick = togglePanel;
        nav.appendChild(navBtn);
      }
    }
    if (!document.getElementById('rrHistBtn')) {
      const bar = document.querySelector('.topbar > div:last-child');
      if (bar) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ghost';
        btn.id = 'rrHistBtn';
        btn.style.fontSize = '12px';
        btn.onclick = togglePanel;
        bar.insertBefore(btn, bar.firstChild);
      }
    }
    if (!document.getElementById('rrHistPanel')) {
      const wrap = document.querySelector('.wrap') || document.querySelector('.main');
      if (wrap) {
        const panel = document.createElement('div');
        panel.id = 'rrHistPanel';
        panel.className = 'card';
        panel.style.cssText = 'display:none;border-color:#334155;padding:14px 16px;margin-bottom:14px';
        wrap.insertBefore(panel, wrap.firstChild);
      }
    }
    render();
  }

  function togglePanel() {
    const p = document.getElementById('rrHistPanel');
    if (!p) return;
    const show = p.style.display === 'none';
    p.style.display = show ? '' : 'none';
    const navBtn = document.getElementById('rrHistNavBtn');
    if (navBtn) navBtn.classList.toggle('active', show);
    if (show) {
      render();
      p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function render() {
    const all = load();
    const btn = document.getElementById('rrHistBtn');
    if (btn) btn.textContent = `🕒 History (${all.length})`;
    const cnt = document.getElementById('rrHistNavCnt');
    if (cnt) cnt.textContent = String(all.length);

    const panel = document.getElementById('rrHistPanel');
    if (!panel || panel.style.display === 'none') return;

    const rows = filterPlat === 'all' ? all : all.filter(r => r.platform === filterPlat);
    const platBadge = p => p === 'facebook' ? 'FB' : (p === 'linkedin' ? 'IN' : 'X');
    const platCol = p => p === 'facebook' ? '#1877f2' : (p === 'linkedin' ? '#0a66c2' : '#94a3b8');

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <div style="display:flex;gap:6px;align-items:center">
          <b style="font-size:13px;color:#fff;margin-right:6px">Recent Runs</b>
          ${['all','facebook','linkedin','x'].map(k =>
            `<button type="button" class="ghost small" data-hf="${k}" style="padding:3px 9px;font-size:11px;${filterPlat===k?'border-color:var(--lime);color:var(--lime)':''}">${k==='all'?'All':platBadge(k)}</button>`
          ).join('')}
        </div>
        <div style="display:flex;gap:6px">
          <button type="button" class="ghost small" id="rrHistClear" style="padding:3px 9px;font-size:11px;color:#f87171">Clear</button>
          <button type="button" class="ghost small" id="rrHistClose" style="padding:3px 9px;font-size:11px">Close</button>
        </div>
      </div>
      <div style="max-height:220px;overflow-y:auto">
        <table class="g-tbl" style="font-size:12px">
          <thead><tr><th>When</th><th>Source</th><th>Query</th><th>Location</th><th>Posts / Emails</th><th>Status</th></tr></thead>
          <tbody>
            ${rows.slice(0, 30).map(r => `<tr>
              <td style="color:var(--mute);white-space:nowrap">${esc(new Date(r.at).toLocaleString())}</td>
              <td><span class="badge" style="background:${platCol(r.platform)}22;color:#fff;border:1px solid ${platCol(r.platform)}66">${platBadge(r.platform)}</span></td>
              <td><b>${esc(r.query)}</b></td>
              <td style="color:var(--mute)">${esc(r.location || '-')}</td>
              <td>${r.posts != null ? `${r.posts} / <b style="color:var(--lime)">${r.emails ?? '-'}</b>` : '-'}</td>
              <td><span class="badge ${r.status==='FAILED'?'b-err':'b-ok'}">${esc(r.status || 'OK')}</span></td>
            </tr>`).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--mute);padding:16px">No runs logged yet.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
    panel.querySelectorAll('[data-hf]').forEach(b => { b.onclick = () => { filterPlat = b.dataset.hf; render(); }; });
    const cl = document.getElementById('rrHistClear');
    if (cl) cl.onclick = () => { save([]); render(); };
    const x = document.getElementById('rrHistClose');
    if (x) x.onclick = () => { panel.style.display = 'none'; };
  }

  window.RRRunHistory = {
    add(entry) {
      const all = load();
      all.unshift({
        at: new Date().toISOString(),
        platform: entry.platform || 'facebook',
        query: entry.query || '',
        location: entry.location || '',
        posts: entry.posts ?? null,
        emails: entry.emails ?? null,
        datasetId: entry.datasetId || '',
        status: entry.status || 'OK'
      });
      save(all);
      render();
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureUI);
  else ensureUI();
})();
