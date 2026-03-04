// 简易数据模型与渲染（带可编辑表单）
const STORAGE_KEY = 'shuabing2_state_v1';
const UI_KEY = 'shuabing2_ui_v1';

let state = {
    units: [{ reg: 'infantry', name: '步兵' }],
    scripts: [{ id: 's1', name: '脚本1', actions: [] }],
    squads: [{ id: 'q1', name: '小队1', group: 'A', members: [], stars: 1, options: {} }],
    configs: []
};

// UI 状态（记住上次打开的分组/激活项）
let uiState = { lastSection: null, lastActive: null };

function loadUI() { try { const s = localStorage.getItem(UI_KEY); if (s) uiState = JSON.parse(s); } catch (e) { } }
function saveUI() { try { localStorage.setItem(UI_KEY, JSON.stringify(uiState)); } catch (e) { } }

function load() { try { const s = localStorage.getItem(STORAGE_KEY); if (s) state = JSON.parse(s); } catch (e) { } }
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function el(id) { return document.getElementById(id); }

function renderMenuList() {
    const ulUnits = el('units-list'); ulUnits.innerHTML = '';
    state.units.forEach((u, i) => {
        const li = document.createElement('li'); li.className = 'item'; li.textContent = `${u.name} (${u.reg})`;
        li.draggable = true; li.dataset.type = 'unit'; li.dataset.index = i;
        li.addEventListener('click', () => { setActiveMenu('unit', i); openDetail('unit', i); }); li.addEventListener('dragstart', onDragStart);
        ulUnits.appendChild(li);
    });

    const ulScripts = el('scripts-list'); ulScripts.innerHTML = '';
    state.scripts.forEach((s, i) => {
        const li = document.createElement('li'); li.className = 'item'; li.textContent = s.name; li.dataset.type = 'script'; li.dataset.index = i; li.addEventListener('click', () => { setActiveMenu('script', i); openDetail('script', i); }); ulScripts.appendChild(li);
    });

    const ulSquads = el('squads-list'); ulSquads.innerHTML = '';
    state.squads.forEach((q, i) => {
        const li = document.createElement('li'); li.className = 'item'; li.textContent = q.name; li.dataset.type = 'squad'; li.dataset.index = i; li.draggable = true; li.addEventListener('click', () => { setActiveMenu('squad', i); openDetail('squad', i); }); li.addEventListener('dragstart', onDragStart); ulSquads.appendChild(li);
    });

    const ulConfigs = el('configs-list'); ulConfigs.innerHTML = '';
    state.configs.forEach((c, i) => { const li = document.createElement('li'); li.className = 'item'; li.textContent = c.name || ('配置' + (i + 1)); li.dataset.type = 'config'; li.dataset.index = i; li.addEventListener('click', () => openDetail('config', i)); ulConfigs.appendChild(li); });
}

function setActiveMenu(type, index) {
    // 清理旧的 active
    document.querySelectorAll('.menu-list li').forEach(li => li.classList.remove('active'));
    const lists = {
        unit: 'units-list', script: 'scripts-list', squad: 'squads-list', config: 'configs-list'
    };
    const listId = lists[type + ''] || null;
    if (listId) {
        const ul = el(listId);
        if (ul) {
            const li = ul.querySelector(`li[data-index="${index}"]`);
            if (li) li.classList.add('active');
        }
    }
    // 更新 header 文本
    const header = el('workspace-header'); if (header) header.querySelector('span').textContent = type === 'unit' ? '单位' : type === 'script' ? '动作脚本' : type === 'squad' ? '作战小队' : type === 'config' ? '刷兵配置' : '使用说明';
    // 保存 UI 状态（当前激活与分组）
    try {
        uiState.lastActive = { type, index };
        uiState.lastSection = type === 'unit' ? 'units' : type === 'script' ? 'scripts' : type === 'squad' ? 'squads' : type === 'config' ? 'configs' : uiState.lastSection;
        saveUI();
    } catch (e) { }
}

function collapseAllSections() {
    document.querySelectorAll('.menu-section').forEach(s => s.classList.add('collapsed'));
}

function openSection(name) {
    collapseAllSections();
    const sec = document.querySelector(`.menu-section[data-section="${name}"]`);
    if (sec) sec.classList.remove('collapsed');
    // 记录用户上次打开的分组
    try { uiState.lastSection = name; saveUI(); } catch (e) { }
}

function toggleSection(name) {
    const sec = document.querySelector(`.menu-section[data-section="${name}"]`);
    if (!sec) return;
    if (sec.classList.contains('collapsed')) openSection(name); else sec.classList.add('collapsed');
}

function openDetail(type, index) {
    const content = el('workspace-content'); content.innerHTML = '';
    if (type === 'unit') renderUnitDetail(content, index);
    else if (type === 'script') renderScriptDetail(content, index);
    else if (type === 'squad') renderSquadDetail(content, index);
    else if (type === 'config') renderConfigDetail(content, index);
}

function inputRow(labelText, inputEl) {
    const row = document.createElement('div'); row.className = 'form-row';
    const label = document.createElement('label'); label.textContent = labelText; row.appendChild(label); row.appendChild(inputEl); return row;
}

function renderUnitDetail(root, i) {
    const u = state.units[i]; root.innerHTML = `<h3>单位 - ${u.name}</h3>`;
    const card = document.createElement('div'); card.className = 'content';
    const regInput = document.createElement('input'); regInput.value = u.reg; const nameInput = document.createElement('input'); nameInput.value = u.name;
    card.appendChild(inputRow('注册名', regInput)); card.appendChild(inputRow('显示名', nameInput));
    const saveBtn = document.createElement('button'); saveBtn.textContent = '保存'; saveBtn.addEventListener('click', () => { u.reg = regInput.value; u.name = nameInput.value; save(); renderMenuList(); openDetail('unit', i); });
    const delBtn = document.createElement('button'); delBtn.textContent = '删除'; delBtn.style.marginLeft = '8px'; delBtn.addEventListener('click', () => { if (confirm('删除该单位？')) { state.units.splice(i, 1); save(); renderMenuList(); el('workspace-content').innerHTML = '<p>已删除</p>'; } });
    card.appendChild(saveBtn); card.appendChild(delBtn); root.appendChild(card);
}

function renderScriptDetail(root, i) {
    const s = state.scripts[i]; root.innerHTML = `<h3>脚本 - ${s.name}</h3>`;
    const card = document.createElement('div'); card.className = 'content';
    const idInput = document.createElement('input'); idInput.value = s.id; const nameInput = document.createElement('input'); nameInput.value = s.name;
    card.appendChild(inputRow('脚本ID', idInput)); card.appendChild(inputRow('脚本名称', nameInput));
    const actionsContainer = document.createElement('div'); actionsContainer.innerHTML = '<h4>行为列表</h4>';
    const list = document.createElement('div'); (s.actions || []).forEach((a, ai) => { const row = document.createElement('div'); row.className = 'item'; row.textContent = `${a.id || ('act' + ai)} - ${a.type || ''}`; list.appendChild(row); });
    actionsContainer.appendChild(list);
    const addAct = document.createElement('button'); addAct.textContent = '添加行为'; addAct.addEventListener('click', () => {
        const aid = prompt('行为ID'); if (!aid) return; const atype = prompt('行为类型'); const p1 = prompt('参数1'); const p2 = prompt('参数2'); s.actions = s.actions || []; s.actions.push({ id: aid, type: atype, p1, p2 }); save(); renderMenuList(); openDetail('script', i);
    });
    card.appendChild(actionsContainer); card.appendChild(addAct);
    const saveBtn = document.createElement('button'); saveBtn.textContent = '保存'; saveBtn.addEventListener('click', () => { s.id = idInput.value; s.name = nameInput.value; save(); renderMenuList(); openDetail('script', i); });
    const delBtn = document.createElement('button'); delBtn.textContent = '删除'; delBtn.style.marginLeft = '8px'; delBtn.addEventListener('click', () => { if (confirm('删除该脚本？')) { state.scripts.splice(i, 1); save(); renderMenuList(); el('workspace-content').innerHTML = '<p>已删除</p>'; } });
    card.appendChild(saveBtn); card.appendChild(delBtn); root.appendChild(card);
}

const squadOptionsList = [
    '可装载', '运输机空投', '考虑建造', '无视离子风暴', '预装载小队', '平民哀叫', '预建造', '小队成员可被重组', '骚扰效果', '用后即弃', '增援部队', '运载器下客后返回', '防卫延缓', '侵略部队', '只为传送', '用于基地防御', '忽视分组', '忽视阻拦', '躲避威胁', '仅攻击敌对方'
];

function renderSquadDetail(root, i) {
    const q = state.squads[i]; root.innerHTML = `<h3>小队 - ${q.name}</h3>`;
    const card = document.createElement('div'); card.className = 'content';
    const idInput = document.createElement('input'); idInput.value = q.id || '';
    const nameInput = document.createElement('input'); nameInput.value = q.name || '';
    const groupSel = document.createElement('select');['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].forEach(g => { const o = document.createElement('option'); o.value = g; o.textContent = g; if (q.group === g) o.selected = true; groupSel.appendChild(o); });
    const scriptSel = document.createElement('select'); const noneOpt = document.createElement('option'); noneOpt.value = ''; noneOpt.textContent = '(无)'; scriptSel.appendChild(noneOpt);
    state.scripts.forEach((s, si) => { const o = document.createElement('option'); o.value = si; o.textContent = s.name; if (q.script === si) o.selected = true; scriptSel.appendChild(o); });
    const tagInput = document.createElement('input'); tagInput.value = q.tag || '';
    const starsSel = document.createElement('select');[1, 2, 3].forEach(sv => { const o = document.createElement('option'); o.value = sv; o.textContent = sv; if (q.stars == sv) o.selected = true; starsSel.appendChild(o); });
    const transportInput = document.createElement('input'); transportInput.type = 'number'; transportInput.value = q.transport_start == null ? '' : q.transport_start;
    const priorityInput = document.createElement('input'); priorityInput.value = q.priority || '';
    const groupStr = document.createElement('input'); groupStr.value = q.groupName || '';
    const maxInput = document.createElement('input'); maxInput.value = q.max || '';
    const appearInput = document.createElement('input'); appearInput.type = 'number'; appearInput.value = q.appear_at || 0;
    const techSel = document.createElement('select'); for (let t = 1; t <= 10; t++) { const o = document.createElement('option'); o.value = t; o.textContent = t; if (q.tech == t) o.selected = true; techSel.appendChild(o); }
    const mindSel = document.createElement('select');[['0', '随机'], ['1', '加入小队'], ['2', '放部队回收厂'], ['3', '放入生化反应炉'], ['4', '寻敌'], ['5', '什么都不做']].forEach(it => { const o = document.createElement('option'); o.value = it[0]; o.textContent = it[1]; if (String(q.mind) == it[0]) o.selected = true; mindSel.appendChild(o); });

    card.appendChild(inputRow('小队ID', idInput)); card.appendChild(inputRow('小队名称', nameInput)); card.appendChild(inputRow('小队所属', groupSel)); card.appendChild(inputRow('关联脚本', scriptSel)); card.appendChild(inputRow('关联标签', tagInput)); card.appendChild(inputRow('星级', starsSel)); card.appendChild(inputRow('运输机起始位置', transportInput)); card.appendChild(inputRow('优先级', priorityInput)); card.appendChild(inputRow('分组', groupStr)); card.appendChild(inputRow('最大', maxInput)); card.appendChild(inputRow('小队出现于', appearInput)); card.appendChild(inputRow('科技等级', techSel)); card.appendChild(inputRow('心控结果', mindSel));

    const optsBox = document.createElement('div'); optsBox.className = 'opts-grid'; optsBox.innerHTML = '<h4>选项配置</h4>';
    squadOptionsList.forEach(opt => { const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = q.options && q.options[opt]; cb.id = 'opt_' + opt; const lb = document.createElement('label'); lb.appendChild(cb); lb.appendChild(document.createTextNode(opt)); optsBox.appendChild(lb); });
    card.appendChild(optsBox);

    card.appendChild(document.createElement('h4')).textContent = '成员 (左侧为已添加，右侧为全部单位，拖拽单位到左侧)';
    const membersArea = document.createElement('div'); membersArea.className = 'members-area';

    // 左侧：已添加成员（可排序、编辑、删除）
    const membersCol = document.createElement('div'); membersCol.className = 'members-col drop-target'; membersCol.dataset.type = 'squad-members'; membersCol.dataset.index = i; membersCol.addEventListener('dragover', e => e.preventDefault()); membersCol.addEventListener('drop', onDropToSquad);
    (q.members || []).forEach((m, mi) => {
        const it = document.createElement('div'); it.className = 'item member-item';
        it.draggable = true; it.dataset.index = mi;
        it.addEventListener('dragstart', onMemberDragStart);
        it.addEventListener('dragend', e => { e.target.classList.remove('dragging'); });
        it.addEventListener('dragover', e => { e.preventDefault(); e.target.classList.add('drag-over'); });
        it.addEventListener('dragleave', e => { e.target.classList.remove('drag-over'); });
        it.addEventListener('drop', onMemberDrop);
        // delete button first
        const del = document.createElement('button'); del.textContent = '×'; del.style.marginRight = '6px'; del.style.fontSize = '12px';
        del.addEventListener('click', () => { q.members.splice(mi, 1); save(); renderMenuList(); openDetail('squad', i); });
        it.appendChild(del);
        // quantity input
        if (m.count != null) {
            const qtyInput = document.createElement('input'); qtyInput.type = 'number'; qtyInput.value = m.count; qtyInput.min = 1; qtyInput.className = 'member-count'; qtyInput.style.width = '60px'; qtyInput.style.marginRight = '8px';
            qtyInput.addEventListener('change', () => { const n = parseInt(qtyInput.value, 10); if (!isNaN(n) && n > 0) { m.count = n; save(); renderMenuList(); openDetail('squad', i); } else { qtyInput.value = m.count; } });
            it.appendChild(qtyInput);
        }
        it.appendChild(document.createTextNode(`${m.name} (${m.reg}) `));
        membersCol.appendChild(it);
    });

    // 右侧：单位调色板，直接拖拽到左侧添加（带搜索）
    const unitsCol = document.createElement('div'); unitsCol.className = 'units-col';
    const upTitle = document.createElement('div'); upTitle.className = 'small'; upTitle.textContent = '全部单位 (拖拽到左侧)'; unitsCol.appendChild(upTitle);
    const search = document.createElement('input'); search.type = 'text'; search.placeholder = '搜索单位（名称或注册名）'; search.className = 'unit-search'; unitsCol.appendChild(search);
    const palette = document.createElement('div'); palette.className = 'unit-palette';

    function renderPalette(filter) {
        palette.innerHTML = '';
        const q = (filter || '').toLowerCase().trim();
        state.units.forEach((u, ui) => {
            if (q) {
                const nm = (u.name || '').toLowerCase();
                const rg = (u.reg || '').toLowerCase();
                if (!nm.includes(q) && !rg.includes(q)) return;
            }
            const uel = document.createElement('div'); uel.className = 'unit-item'; uel.textContent = `${u.name} (${u.reg})`;
            uel.draggable = true; uel.dataset.type = 'unit'; uel.dataset.index = ui; uel.addEventListener('dragstart', onDragStart);
            palette.appendChild(uel);
        });
    }

    search.addEventListener('input', (e) => renderPalette(e.target.value));
    renderPalette();
    unitsCol.appendChild(palette);

    membersArea.appendChild(membersCol);
    membersArea.appendChild(unitsCol);
    card.appendChild(membersArea);

    const saveBtn = document.createElement('button'); saveBtn.textContent = '保存'; saveBtn.addEventListener('click', () => {
        q.id = idInput.value; q.name = nameInput.value; q.group = groupSel.value; q.script = scriptSel.value === '' ? null : parseInt(scriptSel.value, 10); q.tag = tagInput.value; q.stars = parseInt(starsSel.value, 10); q.transport_start = transportInput.value === '' ? null : parseInt(transportInput.value, 10); q.priority = priorityInput.value; q.groupName = groupStr.value; q.max = maxInput.value; q.appear_at = parseInt(appearInput.value || 0, 10); q.tech = parseInt(techSel.value, 10); q.mind = parseInt(mindSel.value, 10);
        q.options = q.options || {}; squadOptionsList.forEach(opt => { q.options[opt] = !!document.getElementById('opt_' + opt).checked; });
        save(); renderMenuList(); openDetail('squad', i);
    });
    const delBtn = document.createElement('button'); delBtn.textContent = '删除'; delBtn.style.marginLeft = '8px'; delBtn.addEventListener('click', () => { if (confirm('删除该小队？')) { state.squads.splice(i, 1); save(); renderMenuList(); el('workspace-content').innerHTML = '<p>已删除</p>'; } });
    card.appendChild(saveBtn); card.appendChild(delBtn); root.appendChild(card);
}

function renderConfigDetail(root, i) {
    const c = state.configs[i]; root.innerHTML = `<h3>刷兵配置 - ${c.name || ('配置' + (i + 1))}</h3>`;
    const card = document.createElement('div'); card.className = 'content';
    const nameInput = document.createElement('input'); nameInput.value = c.name || '';
    const triggerSel = document.createElement('select');[['manual', '手动/未设置'], ['elapsed', '游戏流失时间'], ['time_range', '某时间段内循环']].forEach(it => { const o = document.createElement('option'); o.value = it[0]; o.textContent = it[1]; if (c.trigger === it[0]) o.selected = true; triggerSel.appendChild(o); });
    const startInput = document.createElement('input'); startInput.type = 'number'; startInput.value = c.start || 0; const endInput = document.createElement('input'); endInput.type = 'number'; endInput.value = c.end || 0; const intervalInput = document.createElement('input'); intervalInput.type = 'number'; intervalInput.value = c.interval || 30;
    card.appendChild(inputRow('配置名称', nameInput)); card.appendChild(inputRow('触发条件', triggerSel)); card.appendChild(inputRow('开始时间(秒)', startInput)); card.appendChild(inputRow('结束时间(秒)', endInput)); card.appendChild(inputRow('间隔时间(秒)', intervalInput));
    card.appendChild(document.createElement('h4')).textContent = '小队列表 (可拖拽小队到下方)';
    const target = document.createElement('div'); target.className = 'drop-target'; target.dataset.type = 'config-squads'; target.dataset.index = i; target.addEventListener('dragover', e => e.preventDefault()); target.addEventListener('drop', onDropToConfig);
    (c.squads || []).forEach(si => { const s = state.squads[si]; if (s) { const it = document.createElement('div'); it.className = 'item'; it.textContent = s.name; target.appendChild(it); } });
    card.appendChild(target);
    const saveBtn = document.createElement('button'); saveBtn.textContent = '保存'; saveBtn.addEventListener('click', () => { c.name = nameInput.value; c.trigger = triggerSel.value; c.start = parseInt(startInput.value || 0, 10); c.end = parseInt(endInput.value || 0, 10); c.interval = parseInt(intervalInput.value || 0, 10); save(); renderMenuList(); openDetail('config', i); });
    const delBtn = document.createElement('button'); delBtn.textContent = '删除'; delBtn.style.marginLeft = '8px'; delBtn.addEventListener('click', () => { if (confirm('删除该配置？')) { state.configs.splice(i, 1); save(); renderMenuList(); el('workspace-content').innerHTML = '<p>已删除</p>'; } });
    const addSquadBtn = document.createElement('button'); addSquadBtn.textContent = '快速添加现有小队'; addSquadBtn.style.marginLeft = '8px'; addSquadBtn.addEventListener('click', () => { const idx = prompt('输入小队索引(从0开始)'); const ni = parseInt(idx, 10); if (!isNaN(ni) && state.squads[ni]) { c.squads = c.squads || []; c.squads.push(ni); save(); renderMenuList(); openDetail('config', i); } });
    card.appendChild(saveBtn); card.appendChild(delBtn); card.appendChild(addSquadBtn); root.appendChild(card);
}

function onDragStart(e) { const t = e.target; e.dataTransfer.setData('text/plain', JSON.stringify({ type: t.dataset.type, index: t.dataset.index })); }

// member drag reorder helpers
let draggingMember = { sourceIdx: null, squadIdx: null };
function onMemberDragStart(e) {
    const el = e.target;
    draggingMember.sourceIdx = parseInt(el.dataset.index, 10);
    // find squad index from container
    const sq = el.closest('.drop-target');
    if (sq) draggingMember.squadIdx = parseInt(sq.dataset.index, 10);
    el.classList.add('dragging');
}
function onMemberDrop(e) {
    e.preventDefault();
    const destIdx = parseInt(e.currentTarget.dataset.index, 10);
    const sidx = draggingMember.squadIdx;
    if (sidx != null && destIdx != null && draggingMember.sourceIdx != null && sidx === parseInt(e.currentTarget.closest('.drop-target').dataset.index, 10)) {
        const arr = state.squads[sidx].members;
        const item = arr.splice(draggingMember.sourceIdx, 1)[0];
        arr.splice(destIdx, 0, item);
        save(); renderMenuList(); openDetail('squad', sidx);
    }
}

function onDropToSquad(e) {
    let payload;
    try {
        payload = JSON.parse(e.dataTransfer.getData('text/plain'));
    } catch (_) {
        return; // not a unit drag
    }
    const squadIndex = parseInt(e.currentTarget.dataset.index, 10);
    if (payload && payload.type === 'unit') {
        const unit = state.units[parseInt(payload.index, 10)];
        const entry = Object.assign({ count: 1 }, unit);
        state.squads[squadIndex].members = state.squads[squadIndex].members || [];
        state.squads[squadIndex].members.push(entry);
        save(); renderMenuList(); openDetail('squad', squadIndex);
    }
}

function onDropToConfig(e) {
    const payload = JSON.parse(e.dataTransfer.getData('text/plain'));
    const cfgIndex = parseInt(e.currentTarget.dataset.index, 10);
    if (payload.type === 'squad') {
        const si = parseInt(payload.index, 10);
        const cfg = state.configs[cfgIndex]; if (!cfg.squads) cfg.squads = []; cfg.squads.push(si); save(); renderMenuList(); openDetail('config', cfgIndex);
    }
}

function setupButtons() {
    el('add-unit').addEventListener('click', (e) => {
        e.stopPropagation();
        const newUnit = { reg: ('unit_' + Date.now()), name: '新单位' };
        state.units.push(newUnit); save(); renderMenuList(); const idx = state.units.length - 1; openSection('units'); setActiveMenu('unit', idx); openDetail('unit', idx);
    });
    el('add-script').addEventListener('click', (e) => {
        e.stopPropagation();
        const newScript = { id: ('s' + Date.now()), name: '新脚本', actions: [] };
        state.scripts.push(newScript); save(); renderMenuList(); const idx = state.scripts.length - 1; openSection('scripts'); setActiveMenu('script', idx); openDetail('script', idx);
    });
    el('add-squad').addEventListener('click', (e) => {
        e.stopPropagation();
        const newSquad = { id: ('q' + Date.now()), name: '新小队', group: 'A', members: [], stars: 1, options: {} };
        state.squads.push(newSquad); save(); renderMenuList(); const idx = state.squads.length - 1; openSection('squads'); setActiveMenu('squad', idx); openDetail('squad', idx);
    });
    el('add-config').addEventListener('click', (e) => {
        e.stopPropagation();
        const newCfg = { name: '新配置', trigger: 'manual', start: 0, end: 0, interval: 30, squads: [] };
        state.configs.push(newCfg); save(); renderMenuList(); const idx = state.configs.length - 1; openSection('configs'); setActiveMenu('config', idx); openDetail('config', idx);
    });
    // 导入/导出
    const importFile = el('import-file');
    el('import-btn').addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', handleImportFileChange);
    el('import-paste').addEventListener('click', () => {
        const txt = prompt('粘贴 JSON 内容'); if (!txt) return; try { const obj = JSON.parse(txt); if (confirm('覆盖当前数据？(是=覆盖, 否=合并)')) { state = obj; save(); renderMenuList(); el('workspace-content').innerHTML = '<p>已导入并覆盖当前数据</p>'; } else { mergeImport(obj); save(); renderMenuList(); el('workspace-content').innerHTML = '<p>已合并导入数据</p>'; } } catch (e) { alert('JSON 解析失败: ' + e.message); }
    });
    el('export-btn').addEventListener('click', () => { exportState(); });
}

function exportState() {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'shuabing2_export.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

function handleImportFileChange(e) {
    const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = function () { try { const obj = JSON.parse(r.result); if (confirm('覆盖当前数据？(是=覆盖, 否=合并)')) { state = obj; save(); renderMenuList(); el('workspace-content').innerHTML = '<p>已导入并覆盖当前数据</p>'; } else { mergeImport(obj); save(); renderMenuList(); el('workspace-content').innerHTML = '<p>已合并导入数据</p>'; } } catch (err) { alert('JSON 解析失败: ' + err.message); } }; r.readAsText(f);
    e.target.value = '';
}

function mergeImport(obj) {
    // 简单合并策略：合并数组，保留原始索引之后追加
    if (!obj) return;
    ['units', 'scripts', 'squads', 'configs'].forEach(k => {
        if (Array.isArray(obj[k])) {
            state[k] = state[k] || [];
            state[k] = state[k].concat(obj[k]);
        }
    });
}

function init() { load(); renderMenuList(); setupButtons(); }

document.addEventListener('DOMContentLoaded', init);
// 在 DOM 就绪后设置手风琴行为并默认展开第一个分组
document.addEventListener('DOMContentLoaded', () => {
    // 加载 UI 状态
    loadUI();
    // collapse all then open last or default
    collapseAllSections();
    if (uiState && uiState.lastSection) {
        openSection(uiState.lastSection);
        // 如果存在上次激活项，也高亮它
        if (uiState.lastActive) setActiveMenu(uiState.lastActive.type, uiState.lastActive.index);
    } else {
        openSection('units');
    }
    document.querySelectorAll('.menu-section').forEach(sec => {
        const h3 = sec.querySelector('h3'); if (!h3) return; h3.addEventListener('click', () => { toggleSection(sec.dataset.section); });
    });
});
