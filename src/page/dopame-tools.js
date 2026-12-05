// The tool box of the trip pages: four things TREK did not have, in one panel.
//
//   1. Budget guard      a red line for what the trip may cost, how much of it is spent, a warning
//   2. Place import      paste a list of places (from notes, a chat, a spreadsheet) instead of adding them one by one
//   3. Smart packing     a packing list for the length of the trip and the kind of trip
//   4. Day pace check    days that are empty, crowded or too far apart, bookings that clash, a shorter order
//
// It is plain DOM on top of the page (TREK's React tree is untouched), a button at the lower right of
// every trip page. Everything it does goes through window.trekDopame (dopame-core.js), the same
// functions the system agent's actions call.
(function () {
  'use strict';
  const T = () => window.trekDopame;

  const TEXT = {
    zh: {
      button: '旅行工具箱',
      title: '旅行工具箱',
      close: '关闭',
      tabs: { guard: '预算红线', import: '批量导入地点', packing: '智能行李', pace: '日程节奏体检' },
      tablist: '工具',
      guard: {
        label: '红线（行程币种）',
        save: '保存红线',
        clear: '取消红线',
        hint: '给这次旅行定一个花费上限，花到 80% 提醒，超过红线告警。',
        none: '还没有设置红线。设置后这里显示已花费、剩余和各类别占比。',
        spent: '已花费',
        left: '剩余',
        over: '超出',
        ok: '花费在红线以内。',
        warning: '已经用掉红线的 80% 以上，后面的花费要留意。',
        overLine: '已超过红线！',
        perDay: '平均每天可花',
        categories: '各类别占比',
        saved: '红线已保存',
        invalid: '请输入大于 0 的数字',
        items: '条预算',
      },
      import: {
        label: '每行一个地点',
        hint: '格式：名称 | 纬度, 经度 | 第2天 | 备注（后三项可省略，顺序随意）',
        placeholder: '浅草寺 | 35.7148, 139.7967 | 第1天\n东京塔 | 35.6586, 139.7454 | 第2天 | 傍晚去\n上野公园',
        preview: '识别到',
        lines: '行',
        invalidLines: '无法识别',
        run: '导入地点',
        done: '已导入',
        skipped: '跳过',
        empty: '先粘贴要导入的地点。',
        reason: { name: '缺少名称', coordinates: '坐标超出范围' },
      },
      packing: {
        hint: '选择这次旅行的类型，按行程天数生成行李清单。已经在清单里的物品不会重复添加。',
        scenarios: { abroad: '出境游', beach: '海岛度假', hiking: '户外徒步', winter: '冬季出行', family: '亲子游', business: '商务出差' },
        run: '加入行李清单',
        preview: '将添加',
        existing: '已在清单中',
        done: '已加入行李清单',
        none: '没有需要添加的物品',
        days: '行程天数',
        scenarioGroup: '出行类型',
      },
      pace: {
        refresh: '重新体检',
        hint: '按每个地点的停留时长和步行 4.5 km/h 估算每天的节奏，并检查预订时间冲突。',
        day: '第 {n} 天',
        stops: '个地点',
        km: '公里',
        hours: '小时',
        flags: { empty: '空闲', crowded: '过满', long: '过长', far: '跨度大', clash: '预订冲突' },
        good: '节奏正常',
        optimize: '按最短路线排序',
        saves: '可少走',
        done: '已按最短路线重排第 {n} 天',
        none: '这个行程还没有安排。',
        problems: '有问题的天数',
        clash: '时间冲突',
      },
      error: '出错了：',
      loading: '加载中…',
      newWindow: '在新窗口打开这个行程',
      newWindowFailed: '这里打不开第二个窗口：',
    },
    en: {
      button: 'Trip tools',
      title: 'Trip tools',
      close: 'Close',
      tabs: { guard: 'Budget guard', import: 'Import places', packing: 'Smart packing', pace: 'Day pace check' },
      tablist: 'Tools',
      guard: {
        label: 'Red line (trip currency)',
        save: 'Save red line',
        clear: 'Remove red line',
        hint: 'Set a ceiling for what this trip may cost: a warning from 80 %, an alarm over the line.',
        none: 'No red line yet. Once set, this shows what is spent, what is left and the share per category.',
        spent: 'Spent',
        left: 'Left',
        over: 'Over by',
        ok: 'The spending is within the red line.',
        warning: 'More than 80 % of the red line is used up. Watch the next expenses.',
        overLine: 'Over the red line!',
        perDay: 'Per day allowed',
        categories: 'Share per category',
        saved: 'Red line saved',
        invalid: 'Enter a number above 0',
        items: 'budget items',
      },
      import: {
        label: 'One place per line',
        hint: 'Format: name | lat, lng | day 2 | note (the last three are optional, in any order)',
        placeholder: 'Senso-ji | 35.7148, 139.7967 | day 1\nTokyo Tower | 35.6586, 139.7454 | day 2 | in the evening\nUeno Park',
        preview: 'Recognised',
        lines: 'lines',
        invalidLines: 'not understood',
        run: 'Import places',
        done: 'Imported',
        skipped: 'Skipped',
        empty: 'Paste the places first.',
        reason: { name: 'no name', coordinates: 'coordinates out of range' },
      },
      packing: {
        hint: 'Choose the kind of trip; the list follows the length of the trip. Items already in the list are not added twice.',
        scenarios: { abroad: 'Abroad', beach: 'Beach', hiking: 'Hiking', winter: 'Winter', family: 'With children', business: 'Business' },
        run: 'Add to packing list',
        preview: 'Will add',
        existing: 'already in the list',
        done: 'Added to the packing list',
        none: 'Nothing to add',
        days: 'Trip days',
        scenarioGroup: 'Kind of trip',
      },
      pace: {
        refresh: 'Check again',
        hint: 'The pace of each day from the time at each place and walking at 4.5 km/h, plus booking clashes.',
        day: 'Day {n}',
        stops: 'stops',
        km: 'km',
        hours: 'h',
        flags: { empty: 'Empty', crowded: 'Crowded', long: 'Too long', far: 'Far apart', clash: 'Booking clash' },
        good: 'Pace looks fine',
        optimize: 'Sort by shortest route',
        saves: 'saves',
        done: 'Day {n} reordered by the shortest route',
        none: 'Nothing is planned in this trip yet.',
        problems: 'Days with a problem',
        clash: 'clash',
      },
      error: 'Something went wrong: ',
      loading: 'Loading…',
      newWindow: 'Open this trip in a new window',
      newWindowFailed: 'A second window cannot be opened here: ',
    },
  };
  const tx = () => (T().isZh() ? TEXT.zh : TEXT.en);

  const css = `
    #dopame-tools-button { position: fixed; right: 16px; bottom: 16px; z-index: 2147483000; border: 0; border-radius: 999px; padding: 10px 16px;
      background: #0f766e; color: #fff; font: 600 14px/1.2 system-ui, sans-serif; cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,.35); }
    #dopame-tools-button:hover { background: #115e59; }
    #dopame-tools { position: fixed; right: 16px; bottom: 64px; z-index: 2147483001; width: min(460px, calc(100vw - 32px)); max-height: calc(100vh - 96px);
      display: flex; flex-direction: column; background: #fff; color: #111827; border: 1px solid #d1d5db; border-radius: 12px;
      box-shadow: 0 12px 40px rgba(0,0,0,.35); font: 14px/1.45 system-ui, sans-serif; overflow: hidden; }
    #dopame-tools.dark { background: #18181b; color: #f4f4f5; border-color: #3f3f46; }
    #dopame-tools header { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-bottom: 1px solid rgba(128,128,128,.3); }
    #dopame-tools header h2 { margin: 0; font-size: 15px; }
    #dopame-tools [role=tablist] { display: flex; flex-wrap: wrap; gap: 4px; padding: 8px 10px 0; }
    #dopame-tools [role=tab] { border: 1px solid rgba(128,128,128,.4); border-bottom: 0; border-radius: 8px 8px 0 0; padding: 6px 10px; background: transparent; color: inherit; cursor: pointer; font: inherit; }
    #dopame-tools [role=tab][aria-selected=true] { background: #0f766e; color: #fff; border-color: #0f766e; }
    #dopame-tools [role=tabpanel] { padding: 12px 14px 14px; overflow: auto; border-top: 1px solid rgba(128,128,128,.3); }
    #dopame-tools button.d-btn { border: 1px solid #0f766e; background: #0f766e; color: #fff; border-radius: 8px; padding: 6px 12px; cursor: pointer; font: inherit; }
    #dopame-tools button.d-btn.secondary { background: transparent; color: inherit; border-color: rgba(128,128,128,.6); }
    #dopame-tools button.d-btn:disabled { opacity: .5; cursor: default; }
    #dopame-tools input[type=number], #dopame-tools textarea { box-sizing: border-box; width: 100%; padding: 6px 8px; border-radius: 8px; border: 1px solid rgba(128,128,128,.6); background: transparent; color: inherit; font: inherit; }
    #dopame-tools textarea { min-height: 120px; resize: vertical; font-family: ui-monospace, monospace; }
    #dopame-tools .d-row { display: flex; gap: 8px; align-items: center; margin: 8px 0; flex-wrap: wrap; }
    #dopame-tools .d-hint { opacity: .75; font-size: 12.5px; margin: 6px 0; }
    #dopame-tools .d-bar { height: 12px; border-radius: 6px; background: rgba(128,128,128,.25); overflow: hidden; margin: 8px 0; }
    #dopame-tools .d-bar > span { display: block; height: 100%; background: #16a34a; }
    #dopame-tools .d-bar.warning > span { background: #d97706; }
    #dopame-tools .d-bar.over > span { background: #dc2626; }
    #dopame-tools .d-status.warning { color: #d97706; } #dopame-tools .d-status.over { color: #dc2626; font-weight: 700; } #dopame-tools .d-status.ok { color: #16a34a; }
    #dopame-tools ul { margin: 6px 0; padding-left: 18px; }
    #dopame-tools .d-card { border: 1px solid rgba(128,128,128,.35); border-radius: 8px; padding: 8px 10px; margin: 8px 0; }
    #dopame-tools .d-badge { display: inline-block; border-radius: 999px; padding: 0 8px; margin-left: 4px; font-size: 12px; background: #fde68a; color: #78350f; }
    #dopame-tools .d-badge.bad { background: #fecaca; color: #7f1d1d; }
    #dopame-tools label.d-check { display: inline-flex; gap: 4px; align-items: center; margin-right: 10px; }
  `;

  function h(tag, props, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value === undefined || value === null || value === false) continue;
      if (key === 'class') node.className = value;
      else if (key.startsWith('on')) node.addEventListener(key.slice(2).toLowerCase(), value);
      else if (key in node && key !== 'role' && key !== 'list') node[key] = value;
      else node.setAttribute(key, value === true ? '' : value);
    }
    for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child.nodeType ? child : document.createTextNode(String(child)));
    return node;
  }

  let button = null;
  let panel = null;
  let current = 'guard';
  let timer = null;
  let busy = false;

  // --------------------------------------------------------------- the tabs

  async function renderGuard(body, tripId) {
    const t = tx().guard;
    const report = await T().budgetGuard(tripId);
    const input = h('input', { type: 'number', min: '0', step: 'any', id: 'dopame-cap', value: report.cap ? String(report.cap) : '' });
    const message = h('div', { class: 'd-hint', role: 'status' });
    const save = h('button', {
      class: 'd-btn',
      type: 'button',
      onClick: async () => {
        const value = Number(input.value);
        if (!(value > 0)) {
          message.textContent = t.invalid;
          return;
        }
        await T().budgetGuard(tripId, value);
        message.textContent = t.saved;
        refresh();
      },
    }, t.save);
    const clear = h('button', {
      class: 'd-btn secondary',
      type: 'button',
      onClick: async () => {
        await T().budgetGuard(tripId, null);
        refresh();
      },
    }, t.clear);
    body.append(
      h('div', { class: 'd-hint' }, t.hint),
      h('label', { for: 'dopame-cap' }, t.label),
      h('div', { class: 'd-row' }, input, save, report.cap ? clear : null),
      message,
    );
    if (!report.cap) {
      body.append(h('div', { class: 'd-hint' }, t.none), h('div', null, `${t.spent}: ${report.spent} ${report.currency} (${report.items} ${t.items})`));
      return;
    }
    const width = Math.min(100, report.percent);
    body.append(
      h('div', { class: 'd-bar ' + report.status, role: 'progressbar', 'aria-label': t.spent, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.min(report.percent, 100)) }, h('span', { style: `width:${width}%` })),
      h('div', null, `${t.spent} ${report.spent} / ${report.cap} ${report.currency} (${report.percent}%)`),
      h('div', null, report.remaining >= 0 ? `${t.left} ${report.remaining} ${report.currency}` : `${t.over} ${-report.remaining} ${report.currency}`),
      h('div', { class: 'd-status ' + (report.status === 'over' ? 'over' : report.status), role: 'status' }, report.status === 'over' ? t.overLine : report.status === 'warning' ? t.warning : t.ok),
      report.perDayLimit ? h('div', { class: 'd-hint' }, `${t.perDay} ${report.perDayLimit} ${report.currency}`) : null,
      report.categories.length ? h('div', null, h('strong', null, t.categories), h('ul', null, report.categories.map((c) => h('li', null, `${c.name}: ${c.amount} ${report.currency} (${c.share}%)`)))) : null,
    );
  }

  async function renderImport(body, tripId, keep) {
    const t = tx().import;
    const area = h('textarea', { id: 'dopame-import-text', placeholder: t.placeholder, 'aria-label': t.label });
    area.value = keep.text || '';
    const preview = h('div', { class: 'd-hint', role: 'status' });
    const result = h('div', { role: 'status' });
    const run = h('button', { class: 'd-btn', type: 'button', disabled: true }, t.run);
    const update = () => {
      keep.text = area.value;
      const rows = T().parsePlaceLines(area.value);
      const good = rows.filter((r) => !r.error).length;
      const bad = rows.length - good;
      preview.textContent = rows.length ? `${t.preview} ${good} ${t.lines}` + (bad ? `, ${bad} ${t.invalidLines}` : '') : t.empty;
      run.disabled = good === 0;
    };
    area.addEventListener('input', update);
    run.addEventListener('click', async () => {
      run.disabled = true;
      try {
        const { added, skipped } = await T().importPlaces(tripId, area.value);
        const reasons = tx().import.reason;
        result.replaceChildren(
          h('div', null, `${t.done} ${added.length}: ${added.map((p) => p.name).join(', ') || '—'}`),
          skipped.length ? h('div', null, `${t.skipped} ${skipped.length}`, h('ul', null, skipped.map((s) => h('li', null, `${s.line}: ${s.name || '—'} (${reasons[String(s.reason).replace('invalid ', '')] || s.reason})`)))) : null,
        );
        if (added.length) {
          area.value = '';
          update();
        }
      } catch (error) {
        result.textContent = tx().error + error.message;
      }
    });
    body.append(h('label', { for: 'dopame-import-text' }, t.label), area, h('div', { class: 'd-hint' }, t.hint), preview, h('div', { class: 'd-row' }, run), result);
    update();
  }

  async function renderPacking(body, tripId, keep) {
    const t = tx().packing;
    keep.scenarios = keep.scenarios || new Set();
    const list = h('div', { 'aria-live': 'polite' });
    const result = h('div', { role: 'status' });
    const run = h('button', { class: 'd-btn', type: 'button' }, t.run);
    const draw = async () => {
      const plan = await T().suggestPacking(tripId, [...keep.scenarios], false);
      const fresh = plan.plan.filter((i) => !i.exists);
      list.replaceChildren(
        h('div', { class: 'd-hint' }, `${t.days}: ${plan.days}`),
        h('strong', null, `${t.preview} ${fresh.length}`),
        h('ul', null, fresh.map((i) => h('li', null, `${i.name} × ${i.quantity} (${i.category})`))),
        plan.skippedExisting ? h('div', { class: 'd-hint' }, `${plan.skippedExisting} ${t.existing}`) : null,
      );
      run.disabled = fresh.length === 0;
    };
    const boxes = T().SCENARIOS.map((key) =>
      h('label', { class: 'd-check' }, h('input', { type: 'checkbox', checked: keep.scenarios.has(key), onChange: (event) => { event.target.checked ? keep.scenarios.add(key) : keep.scenarios.delete(key); draw(); } }), t.scenarios[key]),
    );
    run.addEventListener('click', async () => {
      run.disabled = true;
      try {
        const done = await T().suggestPacking(tripId, [...keep.scenarios], true);
        result.textContent = done.added.length ? `${t.done}: ${done.added.length}` : t.none;
        await draw();
      } catch (error) {
        result.textContent = tx().error + error.message;
      }
    });
    body.append(h('div', { class: 'd-hint' }, t.hint), h('fieldset', { class: 'd-card' }, h('legend', null, t.scenarioGroup), boxes), list, h('div', { class: 'd-row' }, run), result);
    await draw();
  }

  async function renderPace(body, tripId, keep) {
    const t = tx().pace;
    const report = await T().dayPace(tripId);
    const refreshButton = h('button', { class: 'd-btn secondary', type: 'button', onClick: () => refresh() }, t.refresh);
    body.append(h('div', { class: 'd-hint' }, t.hint), h('div', { class: 'd-row' }, refreshButton));
    if (keep.note) body.append(h('div', { role: 'status', class: 'd-status ok' }, keep.note));
    if (!report.days.some((d) => d.stops)) body.append(h('div', null, t.none));
    body.append(h('div', null, h('strong', null, `${t.problems}: ${report.problems} / ${report.days.length}`)));
    for (const day of report.days) {
      const badges = day.flags.length ? day.flags.map((f) => h('span', { class: 'd-badge bad' }, t.flags[f])) : [h('span', { class: 'd-badge' }, t.good)];
      const optimize = day.savesKm >= 0.2 && day.betterOrder.length > 2
        ? h('button', {
            class: 'd-btn secondary',
            type: 'button',
            onClick: async () => {
              await T().applyBetterOrder(tripId, day.day);
              keep.note = t.done.replace('{n}', day.day);
              refresh();
            },
          }, `${t.optimize} (${t.saves} ${day.savesKm} ${t.km})`)
        : null;
      body.append(
        h('div', { class: 'd-card' },
          h('div', null, h('strong', null, t.day.replace('{n}', day.day) + (day.date ? ` · ${day.date}` : '')), badges),
          h('div', null, `${day.stops} ${t.stops} · ${day.km} ${t.km} · ${day.totalHours} ${t.hours}`),
          day.clashes.length ? h('div', { class: 'd-status over' }, day.clashes.map((c) => `${t.clash}: ${c[0]} ↔ ${c[1]}`).join('; ')) : null,
          optimize),
      );
    }
  }

  const TABS = { guard: renderGuard, import: renderImport, packing: renderPacking, pace: renderPace };
  const keeps = { import: {}, packing: {}, pace: {}, guard: {} };

  // ------------------------------------------------------------- the panel

  async function refresh() {
    if (!panel || busy) return;
    const tripId = T().currentTripId();
    if (!tripId) return close();
    busy = true;
    const body = panel.querySelector('[role=tabpanel]');
    const next = h('div');
    try {
      await TABS[current](next, tripId, keeps[current]);
    } catch (error) {
      next.replaceChildren(h('div', { class: 'd-status over', role: 'alert' }, tx().error + error.message));
    }
    // keep what is typed: the import form is built once per tab visit, the others are redrawn
    body.replaceChildren(...next.childNodes);
    busy = false;
  }

  function open() {
    if (panel) return;
    const t = tx();
    const dark = document.documentElement.classList.contains('dark') || matchMedia('(prefers-color-scheme: dark)').matches;
    panel = h('div', { id: 'dopame-tools', role: 'dialog', 'aria-label': t.title, class: dark ? 'dark' : '' },
      h('header', null, h('h2', null, t.title), h('div', { class: 'd-row', style: 'margin:0' },
        h('button', { class: 'd-btn secondary', type: 'button', 'aria-label': t.newWindow, title: t.newWindow, onClick: newWindow }, '⧉'),
        h('button', { class: 'd-btn secondary', type: 'button', 'aria-label': t.close, onClick: close }, '×'))),
      h('div', { role: 'tablist', 'aria-label': t.tablist },
        Object.keys(TABS).map((key) => h('button', { role: 'tab', type: 'button', id: 'dopame-tab-' + key, 'aria-selected': String(key === current), onClick: () => select(key) }, t.tabs[key]))),
      h('div', { role: 'tabpanel', 'aria-label': t.tabs[current] }, t.loading));
    document.body.append(panel);
    refresh();
    // Budget and pace follow the trip while the panel is open: another window may change it.
    timer = setInterval(() => {
      if (current === 'guard' && !document.activeElement?.matches?.('#dopame-cap')) refresh();
      if (current === 'pace') refresh();
    }, 5000);
  }

  async function newWindow() {
    const tripId = T().currentTripId();
    const note = panel && panel.querySelector('[role=tabpanel]');
    try {
      await T().openInNewWindow(tripId);
    } catch (error) {
      if (note) note.prepend(h('div', { class: 'd-status over', role: 'alert' }, tx().newWindowFailed + (error && error.message ? error.message : error)));
    }
  }
  function select(key) {
    current = key;
    const t = tx();
    for (const tab of panel.querySelectorAll('[role=tab]')) tab.setAttribute('aria-selected', String(tab.id === 'dopame-tab-' + key));
    panel.querySelector('[role=tabpanel]').setAttribute('aria-label', t.tabs[key]);
    keeps[key].note = null;
    refresh();
  }

  function close() {
    if (timer) clearInterval(timer);
    timer = null;
    if (panel) panel.remove();
    panel = null;
  }

  // The button shows on the pages of a trip only.
  function sync() {
    const onTrip = !!T().currentTripId();
    if (onTrip && !button) {
      button = h('button', { id: 'dopame-tools-button', type: 'button', 'aria-label': tx().button, onClick: () => (panel ? close() : open()) }, '🧰 ' + tx().button);
      document.body.append(button);
    } else if (!onTrip && button) {
      close();
      button.remove();
      button = null;
    }
  }

  function start() {
    document.head.append(h('style', null, css));
    sync();
    setInterval(sync, 400);
  }
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
