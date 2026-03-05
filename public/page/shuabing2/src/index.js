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
        li.addEventListener('click', () => { setActiveMenu('unit', i); openDetail('unit', i); });
        ulUnits.appendChild(li);
    });

    const ulScripts = el('scripts-list'); ulScripts.innerHTML = '';
    state.scripts.forEach((s, i) => {
        const li = document.createElement('li'); li.className = 'item'; li.textContent = s.name; li.dataset.type = 'script'; li.dataset.index = i; li.addEventListener('click', () => { setActiveMenu('script', i); openDetail('script', i); }); ulScripts.appendChild(li);
    });

    const ulSquads = el('squads-list'); ulSquads.innerHTML = '';
    state.squads.forEach((q, i) => {
        const li = document.createElement('li'); li.className = 'item'; li.textContent = q.name; li.dataset.type = 'squad'; li.dataset.index = i; li.addEventListener('click', () => { setActiveMenu('squad', i); openDetail('squad', i); }); ulSquads.appendChild(li);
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
    const regInput = document.createElement('input'); regInput.value = u.reg; regInput.addEventListener('input', () => { u.reg = regInput.value; save(); });
    const nameInput = document.createElement('input'); nameInput.value = u.name; nameInput.addEventListener('input', () => { u.name = nameInput.value; save(); });
    card.appendChild(inputRow('注册名', regInput)); card.appendChild(inputRow('显示名', nameInput));
    const saveBtn = document.createElement('button'); saveBtn.textContent = '保存'; saveBtn.style.marginTop = '10px'; saveBtn.addEventListener('click', () => { u.reg = regInput.value; u.name = nameInput.value; save(); renderMenuList(); openDetail('unit', i); });
    const delBtn = document.createElement('button'); delBtn.textContent = '删除'; delBtn.style.marginLeft = '8px'; delBtn.style.color = 'red'; delBtn.addEventListener('click', () => { if (confirm('删除该单位？')) { state.units.splice(i, 1); save(); renderMenuList(); el('workspace-content').innerHTML = '<p>已删除</p>'; } });
    card.appendChild(saveBtn); card.appendChild(delBtn); root.appendChild(card);
}

function renderScriptDetail(root, i) {
    const s = state.scripts[i]; root.innerHTML = `<h3>脚本 - ${s.name}</h3>`;
    const card = document.createElement('div'); card.className = 'content';
    const idInput = document.createElement('input'); idInput.value = s.id; idInput.addEventListener('input', () => { s.id = idInput.value; save(); });
    const nameInput = document.createElement('input'); nameInput.value = s.name; nameInput.addEventListener('input', () => { s.name = nameInput.value; save(); });
    card.appendChild(inputRow('脚本ID', idInput)); card.appendChild(inputRow('脚本名称', nameInput));

    // actions area with two columns
    const actionsArea = document.createElement('div'); actionsArea.className = 'actions-area';

    const customCol = document.createElement('div'); customCol.className = 'actions-col custom-col';
    customCol.dataset.index = i; // allow identifying script index when dropping on column
    customCol.innerHTML = '<h4>行为列表</h4>';
    const customList = document.createElement('div'); customList.className = 'actions-list';
    customList.dataset.index = i;
    (s.actions || []).forEach((a, ai) => {
        customList.appendChild(createActionItem(a, ai, i));
    });
    // allow dropping into empty list
    customList.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
    customList.addEventListener('dragenter', e => { e.preventDefault(); customList.classList.add('drag-over'); });
    customList.addEventListener('dragleave', e => { customList.classList.remove('drag-over'); });
    customList.addEventListener('drop', (e) => { customList.classList.remove('drag-over'); onActionDrop(e); });
    customCol.appendChild(customList);
    // make whole column a drop target too (helps when list is empty or dragging over padding)
    customCol.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
    customCol.addEventListener('dragenter', e => { e.preventDefault(); customCol.classList.add('drag-over'); });
    customCol.addEventListener('dragleave', e => { customCol.classList.remove('drag-over'); });
    customCol.addEventListener('drop', (e) => {
        customCol.classList.remove('drag-over');
        // only handle if dropped directly on the column (not bubbled from inner list)
        if (e.target === customCol) {
            onActionDrop(e);
        }
    });
    actionsArea.appendChild(customCol);

    const systemCol = document.createElement('div'); systemCol.className = 'actions-col system-col';
    systemCol.innerHTML = '<h4>系统行为</h4>';

    // 添加搜索框
    const searchDiv = document.createElement('div');
    searchDiv.className = 'system-search-container';
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = '搜索系统行为...';
    searchInput.className = 'system-search-input';
    searchDiv.appendChild(searchInput);

    const systemList = document.createElement('div'); systemList.className = 'system-list';
    systemList.id = 'system-actions-list'; // 添加ID方便后续操作
    (window.systemActions || []).forEach((sa, si) => {
        const it = createSystemActionItem(sa, si);
        systemList.appendChild(it);
    });

    systemCol.appendChild(searchDiv);
    systemCol.appendChild(systemList);

    // 添加搜索事件监听器
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const systemItems = systemList.querySelectorAll('.system-item');
        systemItems.forEach(item => {
            const text = item.textContent.toLowerCase();
            if (text.includes(searchTerm)) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });
    });

    // 确保系统行为列也能接收拖拽事件
    systemCol.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
    actionsArea.appendChild(systemCol);

    card.appendChild(actionsArea);

    const saveBtn = document.createElement('button'); saveBtn.textContent = '保存'; saveBtn.style.marginTop = '10px'; saveBtn.addEventListener('click', () => { s.id = idInput.value; s.name = nameInput.value; save(); renderMenuList(); openDetail('script', i); });
    const delBtn = document.createElement('button'); delBtn.textContent = '删除'; delBtn.style.marginLeft = '8px'; delBtn.style.color = 'red'; delBtn.addEventListener('click', () => { if (confirm('删除该脚本？')) { state.scripts.splice(i, 1); save(); renderMenuList(); el('workspace-content').innerHTML = '<p>已删除</p>'; } });
    card.appendChild(saveBtn); card.appendChild(delBtn); root.appendChild(card);
}

// helper to create a custom action element
function createActionItem(action, idx, scriptIdx) {
    const row = document.createElement('div');
    row.className = 'action-item';
    row.draggable = true;
    row.dataset.type = 'action';
    row.dataset.index = idx;
    row.dataset.scriptIdx = scriptIdx;
    // 使用新的拖拽开始事件
    row.addEventListener('dragstart', onActionDragStart);
    row.addEventListener('dragend', e => e.target.classList.remove('dragging'));
    // 为每个action item添加拖拽经过和离开事件
    row.addEventListener('dragover', e => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    });
    row.addEventListener('dragenter', e => {
        e.preventDefault();
        e.target.classList.add('drag-over');
    });
    row.addEventListener('dragleave', e => {
        e.target.classList.remove('drag-over');
    });
    row.addEventListener('drop', onActionDrop);
    // delete button first
    const delBtn = document.createElement('button');
    delBtn.textContent = '×';
    delBtn.style.marginRight = '6px';
    delBtn.style.color = 'red';
    delBtn.style.fontSize = '12px';
    delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const si = parseInt(row.closest('.actions-list').dataset.index, 10);
        if (!isNaN(si) && state.scripts[si] && state.scripts[si].actions) {
            state.scripts[si].actions.splice(idx, 1);
            save(); renderMenuList(); openDetail('script', si);
        }
    });
    row.appendChild(delBtn);
    // line number
    const num = document.createElement('span');
    num.textContent = idx + ':';
    num.style.marginRight = '6px';
    num.style.color = 'var(--muted)';
    row.appendChild(num);
    const label = document.createElement('span');
    label.textContent = `${action.id || ('act' + idx)} - ${action.type || ''}`;
    label.style.cursor = 'pointer';
    label.addEventListener('click', () => { showActionParams(action, row); });
    row.appendChild(label);
    return row;
}

// helper to create a system action element
function createSystemActionItem(sa, idx) {
    const row = document.createElement('div');
    row.className = 'system-item';
    row.draggable = true;
    row.dataset.type = 'system-action';
    row.dataset.index = idx;
    row.addEventListener('dragstart', onDragStart);
    // 添加鼠标悬停效果提示可拖拽
    row.title = '拖拽到左侧行为列表中';
    row.textContent = sa.name;
    return row;
}

// show or toggle parameters editor for an action
function showActionParams(action, container) {
    let editor = container.querySelector('.params-editor');
    if (editor) {
        editor.remove();
        return;
    }
    editor = document.createElement('div');
    editor.className = 'params-editor';
    editor.style.marginTop = '6px';
    const defs = (window.systemActions || []).find(sa => sa.id === action.id)?.params || [];
    (defs.length ? defs : Object.keys(action.params || {}).map(k => ({ key: k, label: k, type: 'text' }))).forEach(def => {
        const inp = def.type === 'select' ? document.createElement('select') : document.createElement('input');
        if (def.type === 'number') inp.type = 'number';
        if (def.type === 'select' && def.options) {
            def.options.forEach(o => { const opt = document.createElement('option'); opt.value = o; opt.textContent = o; if (action.params && action.params[def.key] === o) opt.selected = true; inp.appendChild(opt); });
        } else {
            inp.value = action.params ? action.params[def.key] : '';
        }
        inp.addEventListener('input', () => {
            action.params = action.params || {};
            action.params[def.key] = inp.value;
            save();
        });
        const row = document.createElement('div');
        row.appendChild(document.createTextNode(def.label + ': '));
        row.appendChild(inp);
        editor.appendChild(row);
    });
    container.appendChild(editor);
}

// drag helpers for actions
let draggingAction = { sourceIdx: null };
function onActionDragStart(e) {
    const el = e.target;
    draggingAction.sourceIdx = parseInt(el.dataset.index, 10);
    el.classList.add('dragging');

    // 设置拖拽数据，包括当前拖拽的是自定义行为还是系统行为
    const scriptIdx = parseInt(el.closest('.actions-list')?.dataset.index, 10);
    const payload = {
        type: 'action',
        index: parseInt(el.dataset.index, 10),
        scriptIdx: scriptIdx,
        isCustomAction: true
    };
    e.dataTransfer.setData('text/plain', JSON.stringify(payload));
}

function onActionDrop(e) {
    e.preventDefault();
    e.stopPropagation(); // avoid bubbling triggering other listeners

    // 获取目标元素，判断是拖拽到哪个位置
    let targetElement = e.target;
    let destIdx = -1;
    let scriptIdx = -1;

    // 查找最近的脚本容器
    const scriptElem = e.currentTarget.closest('.actions-list, .actions-col');
    scriptIdx = scriptElem ? parseInt(scriptElem.dataset.index, 10) : NaN;

    // 如果目标元素是action-item，我们需要确定插入位置
    if (targetElement.classList.contains('action-item')) {
        const targetIdx = parseInt(targetElement.dataset.index, 10);
        // 根据鼠标位置决定是在目标元素之前还是之后插入
        const rect = targetElement.getBoundingClientRect();
        const isAboveHalf = e.clientY < rect.top + rect.height / 2;
        destIdx = isAboveHalf ? targetIdx : targetIdx + 1;
    } else {
        // 如果是拖拽到列表空白处，则插入到末尾
        destIdx = state.scripts[scriptIdx]?.actions ? state.scripts[scriptIdx].actions.length : 0;
    }

    // debug info
    console.log('onActionDrop', { scriptIdx, destIdx, target: e.target });

    // handle system action insertion
    let payload;
    try {
        payload = JSON.parse(e.dataTransfer.getData('text/plain'));
    } catch (_) { }
    if (payload) console.log('drop payload', payload);

    // ensure we have a valid script index and script object
    if (!isNaN(scriptIdx) && state.scripts[scriptIdx]) {
        if (payload && payload.type === 'system-action') {
            const sa = (window.systemActions || [])[parseInt(payload.index, 10)];
            if (sa) {
                const newAct = { id: sa.id, type: sa.name, params: {} };
                if (sa.params) sa.params.forEach(p => { newAct.params[p.key] = ''; });
                state.scripts[scriptIdx].actions = state.scripts[scriptIdx].actions || [];

                // 插入到指定位置
                state.scripts[scriptIdx].actions.splice(destIdx, 0, newAct);
                save(); renderMenuList(); openDetail('script', scriptIdx);
            }
            return;
        }

        // handle moving/reordering existing action
        if (payload && payload.type === 'action' && payload.isCustomAction) {
            const sourceScriptIdx = payload.scriptIdx;
            const sourceIdx = payload.index;

            // 移动到不同脚本或同一脚本内的新位置
            if (sourceScriptIdx === scriptIdx) {
                // 同一脚本内移动
                const arr = state.scripts[scriptIdx].actions;
                if (arr && sourceIdx < arr.length) {
                    const item = arr.splice(sourceIdx, 1)[0];
                    // 如果源索引小于目标索引，我们需要调整目标索引，因为已经移除了一个元素
                    const adjustedDestIdx = sourceIdx < destIdx ? destIdx - 1 : destIdx;
                    arr.splice(adjustedDestIdx, 0, item);
                    save(); renderMenuList(); openDetail('script', scriptIdx);
                }
            } else {
                // 跨脚本移动
                if (state.scripts[sourceScriptIdx]?.actions && sourceIdx < state.scripts[sourceScriptIdx].actions.length) {
                    const item = state.scripts[sourceScriptIdx].actions.splice(sourceIdx, 1)[0];
                    state.scripts[scriptIdx].actions = state.scripts[scriptIdx].actions || [];
                    state.scripts[scriptIdx].actions.splice(destIdx, 0, item);
                    save();
                    // 重新渲染两个脚本视图
                    renderMenuList();
                    openDetail('script', scriptIdx);
                }
            }
            return;
        }

        // 旧的处理逻辑作为后备
        if (destIdx !== -1 && draggingAction.sourceIdx != null) {
            const arr = state.scripts[scriptIdx].actions;
            if (arr && draggingAction.sourceIdx < arr.length) {
                const item = arr.splice(draggingAction.sourceIdx, 1)[0];
                const adjustedDestIdx = draggingAction.sourceIdx < destIdx ? destIdx - 1 : destIdx;
                arr.splice(adjustedDestIdx, 0, item);
                save(); renderMenuList(); openDetail('script', scriptIdx);
            }
        }
    } else {
        console.warn('drop ignored: invalid scriptIdx', scriptIdx);
    }
}

const squadOptionsList = [
    '可装载', '运输机空投', '考虑建造', '无视离子风暴', '预装载小队', '平民哀叫', '预建造', '小队成员可被重组', '骚扰效果', '用后即弃', '增援部队', '运载器下客后返回', '防卫延缓', '侵略部队', '只为传送', '用于基地防御', '忽视分组', '忽视阻拦', '躲避威胁', '仅攻击敌对方'
];

function renderSquadDetail(root, i) {
    const q = state.squads[i]; root.innerHTML = `<h3>小队 - ${q.name}</h3>`;
    const card = document.createElement('div'); card.className = 'content';
    const idInput = document.createElement('input'); idInput.value = q.id || ''; idInput.addEventListener('input', () => { q.id = idInput.value; save(); });
    const nameInput = document.createElement('input'); nameInput.value = q.name || ''; nameInput.addEventListener('input', () => { q.name = nameInput.value; save(); });
    const groupSel = document.createElement('select');['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].forEach(g => { const o = document.createElement('option'); o.value = g; o.textContent = g; if (q.group === g) o.selected = true; groupSel.appendChild(o); }); groupSel.addEventListener('change', () => { q.group = groupSel.value; save(); });
    const scriptSel = document.createElement('select'); const noneOpt = document.createElement('option'); noneOpt.value = ''; noneOpt.textContent = '(无)'; scriptSel.appendChild(noneOpt);
    state.scripts.forEach((s, si) => { const o = document.createElement('option'); o.value = si; o.textContent = s.name; if (q.script === si) o.selected = true; scriptSel.appendChild(o); }); scriptSel.addEventListener('change', () => { q.script = scriptSel.value === '' ? null : parseInt(scriptSel.value, 10); save(); });
    const tagInput = document.createElement('input'); tagInput.value = q.tag || ''; tagInput.addEventListener('input', () => { q.tag = tagInput.value; save(); });
    const starsSel = document.createElement('select');[1, 2, 3].forEach(sv => { const o = document.createElement('option'); o.value = sv; o.textContent = sv; if (q.stars == sv) o.selected = true; starsSel.appendChild(o); }); starsSel.addEventListener('change', () => { q.stars = parseInt(starsSel.value, 10); save(); });
    const transportInput = document.createElement('input'); transportInput.type = 'number'; transportInput.value = q.transport_start == null ? '' : q.transport_start; transportInput.addEventListener('input', () => { q.transport_start = transportInput.value === '' ? null : parseInt(transportInput.value, 10); save(); });
    const priorityInput = document.createElement('input'); priorityInput.value = q.priority || ''; priorityInput.addEventListener('input', () => { q.priority = priorityInput.value; save(); });
    const groupStr = document.createElement('input'); groupStr.value = q.groupName || ''; groupStr.addEventListener('input', () => { q.groupName = groupStr.value; save(); });
    const maxInput = document.createElement('input'); maxInput.value = q.max || ''; maxInput.addEventListener('input', () => { q.max = maxInput.value; save(); });
    const appearInput = document.createElement('input'); appearInput.type = 'number'; appearInput.value = q.appear_at || 0; appearInput.addEventListener('input', () => { q.appear_at = parseInt(appearInput.value || 0, 10); save(); });
    const techSel = document.createElement('select'); for (let t = 1; t <= 10; t++) { const o = document.createElement('option'); o.value = t; o.textContent = t; if (q.tech == t) o.selected = true; techSel.appendChild(o); } techSel.addEventListener('change', () => { q.tech = parseInt(techSel.value, 10); save(); });
    const mindSel = document.createElement('select');[['0', '随机'], ['1', '加入小队'], ['2', '放部队回收厂'], ['3', '放入生化反应炉'], ['4', '寻敌'], ['5', '什么都不做']].forEach(it => { const o = document.createElement('option'); o.value = it[0]; o.textContent = it[1]; if (String(q.mind) == it[0]) o.selected = true; mindSel.appendChild(o); }); mindSel.addEventListener('change', () => { q.mind = parseInt(mindSel.value, 10); save(); });

    card.appendChild(inputRow('小队ID', idInput)); card.appendChild(inputRow('小队名称', nameInput)); card.appendChild(inputRow('小队所属', groupSel)); card.appendChild(inputRow('关联脚本', scriptSel)); card.appendChild(inputRow('关联标签', tagInput)); card.appendChild(inputRow('星级', starsSel)); card.appendChild(inputRow('运输机起始位置', transportInput)); card.appendChild(inputRow('优先级', priorityInput)); card.appendChild(inputRow('分组', groupStr)); card.appendChild(inputRow('最大', maxInput)); card.appendChild(inputRow('小队出现于', appearInput)); card.appendChild(inputRow('科技等级', techSel)); card.appendChild(inputRow('心控结果', mindSel));

    const optsBox = document.createElement('div'); optsBox.className = 'opts-grid'; optsBox.innerHTML = '<h4>选项配置</h4>';
    squadOptionsList.forEach(opt => { const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = q.options && q.options[opt]; cb.id = 'opt_' + opt; cb.addEventListener('change', () => { q.options = q.options || {}; q.options[opt] = cb.checked; save(); }); const lb = document.createElement('label'); lb.appendChild(cb); lb.appendChild(document.createTextNode(opt)); optsBox.appendChild(lb); });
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
        const del = document.createElement('button'); del.textContent = '×'; del.style.marginRight = '6px'; del.style.fontSize = '12px'; del.style.color = 'red';
        del.addEventListener('click', () => { q.members.splice(mi, 1); save(); renderMenuList(); openDetail('squad', i); });
        it.appendChild(del);
        // quantity input
        if (m.count != null) {
            const qtyInput = document.createElement('input'); qtyInput.type = 'number'; qtyInput.value = m.count; qtyInput.min = 1; qtyInput.className = 'member-count'; qtyInput.style.width = '60px'; qtyInput.style.marginRight = '8px';
            qtyInput.addEventListener('change', () => { const n = parseInt(qtyInput.value, 10); if (!isNaN(n) && n > 0) { m.count = n; save(); } else { qtyInput.value = m.count; } });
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

    const saveBtn = document.createElement('button'); saveBtn.textContent = '保存'; saveBtn.style.marginTop = '10px'; saveBtn.addEventListener('click', () => {
        q.id = idInput.value; q.name = nameInput.value; q.group = groupSel.value; q.script = scriptSel.value === '' ? null : parseInt(scriptSel.value, 10); q.tag = tagInput.value; q.stars = parseInt(starsSel.value, 10); q.transport_start = transportInput.value === '' ? null : parseInt(transportInput.value, 10); q.priority = priorityInput.value; q.groupName = groupStr.value; q.max = maxInput.value; q.appear_at = parseInt(appearInput.value || 0, 10); q.tech = parseInt(techSel.value, 10); q.mind = parseInt(mindSel.value, 10);
        q.options = q.options || {}; squadOptionsList.forEach(opt => { q.options[opt] = !!document.getElementById('opt_' + opt).checked; });
        save(); renderMenuList(); openDetail('squad', i);
    });
    const delBtn = document.createElement('button'); delBtn.textContent = '删除'; delBtn.style.marginLeft = '8px'; delBtn.style.color = 'red'; delBtn.addEventListener('click', () => { if (confirm('删除该小队？')) { state.squads.splice(i, 1); save(); renderMenuList(); el('workspace-content').innerHTML = '<p>已删除</p>'; } });
    card.appendChild(saveBtn); card.appendChild(delBtn); root.appendChild(card);
}

function renderConfigDetail(root, i) {
    const c = state.configs[i]; root.innerHTML = `<h3>刷兵配置 - ${c.name || ('配置' + (i + 1))}</h3>`;
    const card = document.createElement('div'); card.className = 'content';
    const nameInput = document.createElement('input'); nameInput.value = c.name || ''; nameInput.addEventListener('input', () => { c.name = nameInput.value; save(); });
    const triggerSel = document.createElement('select');[['manual', '手动/未设置'], ['elapsed', '游戏流失时间'], ['time_range', '某时间段内循环']].forEach(it => { const o = document.createElement('option'); o.value = it[0]; o.textContent = it[1]; if (c.trigger === it[0]) o.selected = true; triggerSel.appendChild(o); }); triggerSel.addEventListener('change', () => { c.trigger = triggerSel.value; save(); });
    const startInput = document.createElement('input'); startInput.type = 'number'; startInput.value = c.start || 0; startInput.addEventListener('input', () => { c.start = parseInt(startInput.value || 0, 10); save(); });
    const endInput = document.createElement('input'); endInput.type = 'number'; endInput.value = c.end || 0; endInput.addEventListener('input', () => { c.end = parseInt(endInput.value || 0, 10); save(); });
    const intervalInput = document.createElement('input'); intervalInput.type = 'number'; intervalInput.value = c.interval || 30; intervalInput.addEventListener('input', () => { c.interval = parseInt(intervalInput.value || 0, 10); save(); });
    card.appendChild(inputRow('配置名称', nameInput)); card.appendChild(inputRow('触发条件', triggerSel)); card.appendChild(inputRow('开始时间 (秒)', startInput)); card.appendChild(inputRow('结束时间 (秒)', endInput)); card.appendChild(inputRow('间隔时间 (秒)', intervalInput));
        
    // 双栏布局：左侧已添加小队，右侧作战小队列表
    card.appendChild(document.createElement('h4')).textContent = '小队配置 (从右侧拖拽作战小队到左侧)';
    const squadsArea = document.createElement('div'); squadsArea.className = 'config-squads-area';
        
    // 左侧：已添加的小队（可删除、可排序）
    const selectedCol = document.createElement('div'); selectedCol.className = 'selected-squads-col';
    selectedCol.innerHTML = '<div class="small">已添加小队</div>';
    const target = document.createElement('div'); target.className = 'drop-target'; target.dataset.type = 'config-squads'; target.dataset.index = i; target.addEventListener('dragover', e => e.preventDefault()); target.addEventListener('drop', onDropToConfig);
    (c.squads || []).forEach((si, idx) => {
        const s = state.squads[si];
        if (s) {
            const it = document.createElement('div');
            it.className = 'item squad-item';
            it.draggable = true;
            it.dataset.type = 'config-squad';
            it.dataset.index = idx;
            it.dataset.configIdx = i;
            
            // 删除按钮放前面
            const delBtn = document.createElement('button');
            delBtn.textContent = '×';
            delBtn.style.marginRight = '8px';
            delBtn.style.fontSize = '12px';
            delBtn.style.color = 'red';
            delBtn.addEventListener('click', () => {
                c.squads.splice(idx, 1);
                save();
                renderMenuList();
                openDetail('config', i);
            });
            it.appendChild(delBtn);
            
            // 小队名称
            const nameSpan = document.createElement('span');
            nameSpan.textContent = s.name;
            nameSpan.style.flex = '1';
            it.appendChild(nameSpan);
            
            // 拖拽事件
            it.addEventListener('dragstart', onConfigSquadDragStart);
            it.addEventListener('dragend', e => e.target.classList.remove('dragging'));
            it.addEventListener('dragover', onConfigSquadDragOver);
            it.addEventListener('dragenter', e => { e.preventDefault(); e.target.classList.add('drag-over'); });
            it.addEventListener('dragleave', e => e.target.classList.remove('drag-over'));
            it.addEventListener('drop', onConfigSquadDrop);
            
            target.appendChild(it);
        }
    });
    selectedCol.appendChild(target);
        
    // 右侧：作战小队列表（带搜索）
    const availableCol = document.createElement('div'); availableCol.className = 'available-squads-col';
    availableCol.innerHTML = '<div class="small">作战小队列表 (拖拽到左侧)</div>';
    const search = document.createElement('input');
    search.type = 'text';
    search.placeholder = '搜索作战小队...';
    search.className = 'squad-search-input';
    availableCol.appendChild(search);
        
    const squadsPalette = document.createElement('div');
    squadsPalette.className = 'squads-palette';
        
    function renderSquadsPalette(filter) {
        squadsPalette.innerHTML = '';
        const q = (filter || '').toLowerCase().trim();
        state.squads.forEach((s, si) => {
            if (q) {
                const nm = (s.name || '').toLowerCase();
                if (!nm.includes(q)) return;
            }
            const sel = document.createElement('div');
            sel.className = 'squad-option-item';
            sel.textContent = s.name;
            sel.draggable = true;
            sel.dataset.type = 'squad';
            sel.dataset.index = si;
            sel.addEventListener('dragstart', onDragStart);
            squadsPalette.appendChild(sel);
        });
    }
        
    search.addEventListener('input', (e) => renderSquadsPalette(e.target.value));
    renderSquadsPalette();
    availableCol.appendChild(squadsPalette);
        
    squadsArea.appendChild(selectedCol);
    squadsArea.appendChild(availableCol);
    card.appendChild(squadsArea);
    const saveBtn = document.createElement('button'); saveBtn.textContent = '保存'; saveBtn.style.marginTop = '10px'; saveBtn.addEventListener('click', () => { c.name = nameInput.value; c.trigger = triggerSel.value; c.start = parseInt(startInput.value || 0, 10); c.end = parseInt(endInput.value || 0, 10); c.interval = parseInt(intervalInput.value || 0, 10); save(); renderMenuList(); openDetail('config', i); });
    const delBtn = document.createElement('button'); delBtn.textContent = '删除'; delBtn.style.marginLeft = '8px'; delBtn.style.color = 'red'; delBtn.addEventListener('click', () => { if (confirm('删除该配置？')) { state.configs.splice(i, 1); save(); renderMenuList(); el('workspace-content').innerHTML = '<p>已删除</p>'; } });
    card.appendChild(saveBtn); card.appendChild(delBtn); root.appendChild(card);
}

function onDragStart(e) {
    const t = e.target; const payload = { type: t.dataset.type, index: t.dataset.index };
    e.dataTransfer.setData('text/plain', JSON.stringify(payload));
    // allow copying/moving
    e.dataTransfer.effectAllowed = 'copy';
    console.log('dragstart', payload);
}

// global listener to catch any dragstart (debug)
document.addEventListener('dragstart', e => {
    console.log('global dragstart event', e.target, e);
});
// global drop listener to see if any drop occurs anywhere
document.addEventListener('drop', e => {
    console.log('global drop event', e.target, e);
});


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
    const sidx = parseInt(e.currentTarget.closest('.drop-target').dataset.index, 10);

    // Check for unit drag
    let payload;
    try {
        payload = JSON.parse(e.dataTransfer.getData('text/plain'));
    } catch (_) { }

    if (payload && payload.type === 'unit') {
        // Insert unit at destIdx
        const unit = state.units[parseInt(payload.index, 10)];
        const entry = Object.assign({ count: 1 }, unit);
        state.squads[sidx].members.splice(destIdx, 0, entry);
        save(); renderMenuList(); openDetail('squad', sidx);
        return;
    }

    // Otherwise, handle member reorder
    if (sidx != null && destIdx != null && draggingMember.sourceIdx != null && sidx === draggingMember.squadIdx) {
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

// config squads drag reorder helpers
let draggingConfigSquad = { sourceIdx: null, configIdx: null };

function onConfigSquadDragStart(e) {
    const el = e.target;
    draggingConfigSquad.sourceIdx = parseInt(el.dataset.index, 10);
    draggingConfigSquad.configIdx = parseInt(el.dataset.configIdx, 10);
    el.classList.add('dragging');
    
    const payload = {
        type: 'config-squad',
        index: parseInt(el.dataset.index, 10),
        configIdx: parseInt(el.dataset.configIdx, 10)
    };
    e.dataTransfer.setData('text/plain', JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'move';
}

function onConfigSquadDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function onConfigSquadDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const targetEl = e.target.closest('.squad-item');
    if (!targetEl) return;
    
    const destIdx = parseInt(targetEl.dataset.index, 10);
    const configIdx = parseInt(targetEl.dataset.configIdx, 10);
    
    // Check for external squad drag (from right panel)
    let payload;
    try {
        payload = JSON.parse(e.dataTransfer.getData('text/plain'));
    } catch (_) { }
    
    if (payload && payload.type === 'squad' && payload.configIdx == null) {
        // Insert new squad at destIdx
        const squadIdx = parseInt(payload.index, 10);
        const cfg = state.configs[configIdx];
        cfg.squads = cfg.squads || [];
        cfg.squads.splice(destIdx, 0, squadIdx);
        save(); renderMenuList(); openDetail('config', configIdx);
        return;
    }
    
    // Handle reorder within same config
    if (payload && payload.type === 'config-squad' && draggingConfigSquad.sourceIdx != null) {
        const srcIdx = draggingConfigSquad.sourceIdx;
        const cfgIdx = draggingConfigSquad.configIdx;
        
        if (cfgIdx === configIdx && srcIdx !== destIdx) {
            const arr = state.configs[cfgIdx].squads;
            const item = arr.splice(srcIdx, 1)[0];
            const adjustedDestIdx = srcIdx < destIdx ? destIdx - 1 : destIdx;
            arr.splice(adjustedDestIdx, 0, item);
            save(); renderMenuList(); openDetail('config', configIdx);
        }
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

    // 添加保存快捷键 Ctrl+S
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            save();
        }
    });
});
