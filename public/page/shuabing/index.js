let queueCounter = 0;
let unitCounter = 0;

// 添加队列
function addQueue(title = null, pathPoint = 0, owner = "A", actionMode = "自动寻敌", waypoint = 0, spawnMethod = "直接刷出") {
    queueCounter++;
    const container = document.getElementById('queues-container');
    const queueId = `queue-${queueCounter}`;

    const queueTitle = title || `队列 ${queueCounter}`;

    const queueDiv = document.createElement('div');
    queueDiv.className = 'queue-container';
    queueDiv.id = queueId;

    queueDiv.innerHTML = `
                <div class="queue-header">
                    <div class="queue-title-section">
                        <div class="queue-info">
                            <span class="queue-title" onclick="editQueueTitle('${queueId}')">${queueTitle}</span>
                            <span class="queue-spawn-point" onclick="editQueueSpawnPoint('${queueId}')">刷兵点: ${pathPoint}</span>
                            <span class="queue-spawn-method" onclick="editQueueSpawnMethod('${queueId}')">刷兵方式: ${spawnMethod}</span>
                            <span class="queue-action-mode" onclick="editQueueActionMode('${queueId}')">行动方式: ${actionMode}</span>
                            <span class="queue-waypoint" onclick="editQueueWaypoint('${queueId}')">标记点: ${waypoint}</span>
                            <span class="queue-owner" onclick="editQueueOwner('${queueId}')">所属方: ${owner}</span>
                        </div>
                        <button class="collapse-btn" onclick="toggleQueueCollapse('${queueId}')">▼</button>
                    </div>
                    <div class="queue-actions">
                        <div class="dropdown">
                            <button class="btn dropdown-btn">批量设置 ▼</button>
                            <div class="dropdown-content">
                                <button class="dropdown-item" onclick="showBatchSetSpawnTimeModal('${queueId}')">设置出生时间</button>
                                <button class="dropdown-item" onclick="showBatchSetCountModal('${queueId}')">设置生成个数</button>
                                <button class="dropdown-item" onclick="showBatchSetLevelModal('${queueId}')">设置等级</button>
                            </div>
                        </div>
                        <button class="btn copy" onclick="copyQueue('${queueId}')">复制</button>
                        <button class="btn delete" onclick="deleteQueue('${queueId}')">删除队列</button>
                    </div>
                </div>
                <div class="queue-content" id="queue-content-${queueId}">
                    <div class="drop-hint" id="drop-hint-${queueId}">
                        <p>请从左侧拖拽内置单位到此区域添加</p>
                    </div>
                    <table class="unit-table">
                        <thead>
                            <tr>
                                <th>出生时间</th>
                                <th>注册名</th>
                                <th>显示名</th>
                                <th>生成个数</th>
                                <th>等级</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody id="unit-list-${queueId}" class="unit-sortable">
                            <!-- 空列表时也保持tbody存在 -->
                        </tbody>
                    </table>
                </div>
            `;

    container.appendChild(queueDiv);

    // 初始化该队列的拖拽功能
    initQueueDragSort(queueId);

    // 绑定从内置单位拖入的功能
    bindBuiltinDrag(queueId);

    // 绑定自定义单位拖拽功能
    bindCustomUnitToQueue(queueId);
}

// 队列折叠/展开功能
function toggleQueueCollapse(queueId) {
    const content = document.getElementById(`queue-content-${queueId}`);
    const collapseBtn = document.querySelector(`#${queueId} .collapse-btn`);

    if (content.style.display === 'none') {
        // 展开队列
        content.style.display = 'block';
        collapseBtn.textContent = '▼';
        collapseBtn.title = '收起队列';
    } else {
        // 收起队列
        content.style.display = 'none';
        collapseBtn.textContent = '▶';
        collapseBtn.title = '展开队列';
    }
}

// 删除队列
function deleteQueue(queueId) {
    document.getElementById(queueId).remove();
}

// 复制队列功能
function copyQueue(sourceQueueId) {
    const sourceQueue = document.getElementById(sourceQueueId);
    const sourceContent = document.getElementById(`queue-content-${sourceQueueId}`);
    const sourceUnitList = document.getElementById(`unit-list-${sourceQueueId}`);

    if (!sourceQueue) {
        console.error(`Source queue with ID ${sourceQueueId} not found`);
        return;
    }

    queueCounter++;
    // 创建新队列
    const newQueueId = `queue-${queueCounter}`;
    const newQueueDiv = document.createElement('div');
    newQueueDiv.className = 'queue-container';
    newQueueDiv.id = newQueueId;

    // 获取源队列信息
    const titleElement = sourceQueue.querySelector('.queue-title');
    const spawnPointElement = sourceQueue.querySelector('.queue-spawn-point');
    const spawnMethodElement = sourceQueue.querySelector('.queue-spawn-method');
    const actionModeElement = sourceQueue.querySelector('.queue-action-mode');
    const waypointElement = sourceQueue.querySelector('.queue-waypoint');
    const ownerElement = sourceQueue.querySelector('.queue-owner');

    if (!titleElement) {
        console.error(`Queue title element not found in source queue ${sourceQueueId}`);
        return;
    }

    const sourceTitle = titleElement.textContent;
    const queueNumber = sourceTitle.replace('队列 ', '');

    // 获取刷兵点的值
    let spawnPoint = 0;
    let spawnMethod = "直接刷出";
    let actionMode = "自动寻敌";
    let waypoint = 0;
    let owner = "A";

    if (spawnPointElement) {
        const spawnPointText = spawnPointElement.textContent;
        spawnPoint = parseInt(spawnPointText.replace('刷兵点: ', '')) || 0;
    }

    if (spawnMethodElement) {
        const spawnMethodText = spawnMethodElement.textContent;
        spawnMethod = spawnMethodText.replace('刷兵方式: ', '');
    }

    if (actionModeElement) {
        const actionModeText = actionModeElement.textContent;
        actionMode = actionModeText.replace('行动方式: ', '');
    }

    if (waypointElement) {
        const waypointText = waypointElement.textContent;
        waypoint = parseInt(waypointText.replace('标记点: ', '')) || 0;
    }

    if (ownerElement) {
        const ownerText = ownerElement.textContent;
        owner = ownerText.replace('所属方: ', '');
    }

    newQueueDiv.innerHTML = `
                <div class="queue-header">
                    <div class="queue-title-section">
                        <div class="queue-info">
                            <span class="queue-title" onclick="editQueueTitle('${newQueueId}')">队列 ${queueCounter} (复制自${queueNumber})</span>
                            <span class="queue-spawn-point" onclick="editQueueSpawnPoint('${newQueueId}')">刷兵点: ${spawnPoint}</span>
                            <span class="queue-spawn-method" onclick="editQueueSpawnMethod('${newQueueId}')">刷兵方式: ${spawnMethod}</span>
                            <span class="queue-action-mode" onclick="editQueueActionMode('${newQueueId}')">行动方式: ${actionMode}</span>
                            <span class="queue-waypoint" onclick="editQueueWaypoint('${newQueueId}')">标记点: ${waypoint}</span>
                            <span class="queue-owner" onclick="editQueueOwner('${newQueueId}')">所属方: ${owner}</span>
                        </div>
                        <button class="collapse-btn" onclick="toggleQueueCollapse('${newQueueId}')">▼</button>
                    </div>
                    <div class="queue-actions">
                        <div class="dropdown">
                            <button class="btn dropdown-btn">批量设置 ▼</button>
                            <div class="dropdown-content">
                                <button class="dropdown-item" onclick="showBatchSetSpawnTimeModal('${newQueueId}')">设置出生时间</button>
                                <button class="dropdown-item" onclick="showBatchSetCountModal('${newQueueId}')">设置生成个数</button>
                                <button class="dropdown-item" onclick="showBatchSetLevelModal('${newQueueId}')">设置等级</button>
                            </div>
                        </div>
                        <button class="btn copy" onclick="copyQueue('${newQueueId}')">复制</button>
                        <button class="btn delete" onclick="deleteQueue('${newQueueId}')">删除队列</button>
                    </div>
                </div>
                <div class="queue-content" id="queue-content-${newQueueId}">
                    <div class="drop-hint" id="drop-hint-${newQueueId}">
                        <p>请从左侧拖拽内置单位到此区域添加</p>
                    </div>
                    <table class="unit-table">
                        <thead>
                            <tr>
                                <th>出生时间</th>
                                <th>注册名</th>
                                <th>显示名</th>
                                <th>生成个数</th>
                                <th>等级</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody id="unit-list-${newQueueId}" class="unit-sortable">
                        </tbody>
                    </table>
                </div>
            `;

    // 插入到源队列后面
    sourceQueue.parentNode.insertBefore(newQueueDiv, sourceQueue.nextSibling);

    // 复制单位数据
    const sourceUnits = sourceUnitList.querySelectorAll('.unit-row');
    const newUnitList = document.getElementById(`unit-list-${newQueueId}`);
    const dropHint = document.getElementById(`drop-hint-${newQueueId}`);

    sourceUnits.forEach(unitRow => {
        const newUnitId = `unit-${unitCounter++}`;
        const cells = unitRow.querySelectorAll('td:not(:last-child)');
        const values = Array.from(cells).map(cell => cell.textContent);

        const newRow = document.createElement('tr');
        newRow.className = 'unit-row';
        newRow.id = newUnitId;
        newRow.draggable = true;
        newRow.innerHTML = `
                    <td class="editable-cell editable-field" onclick="editCell(this)">${values[0]}</td>
                    <td class="editable-cell readonly-field">${values[1].toUpperCase()}</td>
                    <td class="editable-cell readonly-field">${values[2]}</td>
                    <td class="editable-cell editable-field" onclick="editCell(this)">${values[3]}</td>
                    <td class="editable-cell editable-field" onclick="editCell(this)">${values[4] || '1'}</td>
                    <td>
                        <button class="btn delete" onclick="deleteUnit('${newUnitId}')">删除</button>
                    </td>
                `;

        newUnitList.appendChild(newRow);
        bindUnitDragEvents(newRow, newQueueId);
    });

    // 隐藏提示文本（如果列表不为空）
    if (sourceUnits.length > 0 && dropHint) {
        dropHint.style.display = 'none';
    }

    // 初始化新队列的拖拽功能
    initQueueDragSort(newQueueId);
    bindBuiltinDrag(newQueueId);
    bindCustomUnitToQueue(newQueueId);

    // 给用户反馈
    showMessage(`队列 ${queueNumber} 已成功复制为队列 ${queueCounter}`);
}

// 显示消息提示
function showMessage(message) {
    // 创建消息元素
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message-toast';
    msgDiv.textContent = message;

    // 添加到页面
    document.body.appendChild(msgDiv);

    // 3秒后自动移除
    setTimeout(() => {
        if (msgDiv.parentNode) {
            msgDiv.parentNode.removeChild(msgDiv);
        }
    }, 3000);
}


// 删除单位
function deleteUnit(unitId) {
    const row = document.getElementById(unitId);
    const unitList = row.parentElement;
    const queueId = unitList.id.replace('unit-list-', '');
    const dropHint = document.getElementById(`drop-hint-${queueId}`);

    row.remove();

    // 如果列表变为空，显示提示文本
    if (unitList.querySelectorAll('.unit-row').length === 0 && dropHint) {
        dropHint.style.display = 'block';
    }
}

// 编辑单位 - 弹窗方式
function editUnit(unitId) {
    const row = document.getElementById(unitId);
    const cells = row.querySelectorAll('td:not(:last-child)');

    // 获取当前值
    const values = Array.from(cells).map(cell => cell.textContent);

    // 创建弹窗
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>编辑单位信息</h3>
                        <button class="modal-close-btn" onclick="closeModal(this.closest('.modal'))">×</button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group-horizontal">
                            <label>出生时间:</label>
                            <input type="number" id="edit-spawn-time" value="${values[0]}" min="0">
                        </div>
                        <div class="form-group-horizontal">
                            <label>注册名:</label>
                            <input type="text" id="edit-register-name" value="${values[1]}">
                        </div>
                        <div class="form-group-horizontal">
                            <label>显示名:</label>
                            <input type="text" id="edit-display-name" value="${values[2]}">
                        </div>
                        <div class="form-group-horizontal">
                            <label>生成个数:</label>
                            <input type="number" id="edit-count" value="${values[3]}" min="1">
                        </div>
                        <div class="modal-buttons">
                            <button class="btn" onclick="saveUnitEdit('${unitId}', this.closest('.modal'))">保存</button>
                            <button class="btn" onclick="closeModal(this.closest('.modal'))">取消</button>
                        </div>
                    </div>
                </div>
            `;

    document.body.appendChild(modal);
    modal.querySelector('#edit-spawn-time').focus();
}

// 保存单位编辑
function saveUnitEdit(unitId, modal) {
    const row = document.getElementById(unitId);
    const cells = row.querySelectorAll('td:not(:last-child)');

    // 获取所有字段的新值
    const spawnTime = document.getElementById('edit-spawn-time').value;
    const registerName = document.getElementById('edit-register-name').value;
    const displayName = document.getElementById('edit-display-name').value;
    const count = document.getElementById('edit-count').value;

    // 更新所有列
    cells[0].textContent = spawnTime;
    cells[1].textContent = registerName;
    cells[2].textContent = displayName;
    cells[3].textContent = count;

    closeModal(modal);
}

// 关闭弹窗
function closeModal(modal) {
    if (modal && modal.parentNode) {
        document.body.removeChild(modal);
    }
}

// ESC键关闭弹窗
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        const modal = document.querySelector('.modal');
        if (modal) {
            closeModal(modal);
        }
    }
});

// 切换编辑模式
function toggleEditMode(cell) {
    if (cell.classList.contains("preview-mode")) {
        const text = cell.textContent;
        cell.classList.remove("preview-mode");
        cell.classList.add("edit-mode");
        cell.innerHTML = `<input type="text" value="${text}" onblur="saveAndExit(this)" onkeypress="handleKeyPress(event, this)" />`;
        cell.querySelector("input").focus();
    }
}

// 保存并退出编辑模式
function saveAndExit(input) {
    const parent = input.parentElement;
    const value = input.value || input.placeholder;
    parent.classList.remove("edit-mode");
    parent.classList.add("preview-mode");
    parent.textContent = value;
    parent.onclick = () => toggleEditMode(parent);
}

// 处理键盘事件
function handleKeyPress(event, input) {
    if (event.key === "Enter") {
        saveAndExit(input);
    }
}

// 编辑单元格（直接在单元格内编辑）
function editCell(cell) {
    // 检查是否是只读字段或已经在编辑状态
    if (cell.classList.contains('readonly-field') || cell.classList.contains('editing')) {
        return; // 如果是只读字段或已经在编辑状态，则不执行任何操作
    }

    // 在清空单元格内容之前先获取原始内容
    let originalContent = cell.getAttribute('data-original-value');
    if (!originalContent && cell.children.length === 0) {
        // 如果没有存储原始值且当前不是输入框状态，则使用当前文本内容
        originalContent = cell.textContent.trim();
    } else if (!originalContent && cell.children.length > 0) {
        // 如果当前是输入框状态，需要获取输入框的值
        const input = cell.querySelector('input');
        if (input) {
            originalContent = input.value;
        } else {
            originalContent = cell.textContent.trim();
        }
    }

    // 创建输入框
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit-input'; // 使用美化的输入框样式
    // 如果是出生时间或生成个数列，则使用数字输入
    if (cell.cellIndex === 0 || cell.cellIndex === 3) {
        input.type = 'number';
    }
    input.value = originalContent;
    input.defaultValue = originalContent; // 确保有默认值

    // 保存函数
    const save = () => {
        cell.textContent = input.value;
        // 存储编辑后的值到data属性
        cell.setAttribute('data-original-value', input.value);
        cell.classList.remove('editing');
        input.removeEventListener('blur', save);
        input.removeEventListener('keypress', handleKeypress);

        // 重新添加可编辑或只读类
        if (cell.classList.contains('editable-field')) {
            cell.classList.add('editable-cell', 'editable-field');
        } else {
            cell.classList.add('editable-cell', 'readonly-field');
        }
    };

    // 处理按键事件
    const handleKeypress = (e) => {
        if (e.key === 'Enter') {
            save();
        } else if (e.key === 'Escape') {
            cell.textContent = originalContent; // 恢复原始内容
            // 恢复原始值到data属性
            cell.setAttribute('data-original-value', originalContent);
            cell.classList.remove('editing');
            input.removeEventListener('blur', save);
            input.removeEventListener('keypress', handleKeypress);

            // 重新添加可编辑或只读类
            if (cell.classList.contains('editable-field')) {
                cell.classList.add('editable-cell', 'editable-field');
            } else {
                cell.classList.add('editable-cell', 'readonly-field');
            }
        }
    };

    // 确保单元格有相对定位，这样绝对定位的输入框才能相对于单元格定位
    cell.style.position = 'relative';
    cell.style.overflow = 'hidden';   // 防止输入框溢出

    // 替换单元格内容
    cell.innerHTML = '';
    // 存储当前值到data属性
    cell.setAttribute('data-original-value', originalContent);
    cell.appendChild(input);
    input.focus();
    input.select(); // 选中文本以便编辑

    cell.classList.add('editing');

    // 绑定事件
    input.addEventListener('blur', save);
    input.addEventListener('keypress', handleKeypress);
}

// 保存单位编辑（保留此函数以防其他地方调用）
function saveUnitEdit(unitId, modal) {
    const row = document.getElementById(unitId);
    const cells = row.querySelectorAll('td:not(:last-child)');

    // 获取所有字段的新值
    const spawnTime = document.getElementById('edit-spawn-time').value;
    const registerName = document.getElementById('edit-register-name').value;
    const displayName = document.getElementById('edit-display-name').value;
    const count = document.getElementById('edit-count').value;

    // 更新所有列
    cells[0].textContent = spawnTime;
    cells[1].textContent = registerName;
    cells[2].textContent = displayName;
    cells[3].textContent = count;

    closeModal(modal);
}

// 关闭弹窗（保留此函数以防其他地方调用）
function closeModal(modal) {
    if (modal && modal.parentNode) {
        document.body.removeChild(modal);
    }
}


// 添加自定义单位
function addCustomUnit() {
    const nameInput = document.getElementById('custom-unit-name');
    const displayNameInput = document.getElementById('custom-unit-display');

    const name = nameInput.value.trim();
    const displayName = displayNameInput.value.trim();

    if (!name) {
        showMessage('请输入注册名', 'error');
        return;
    }

    if (!displayName) {
        showMessage('请输入显示名', 'error');
        return;
    }

    // 创建自定义单位元素
    const customUnitsContainer = document.getElementById('custom-units');
    const unitId = `custom-unit-${Date.now()}`; // 使用时间戳确保唯一性

    const unitElement = document.createElement('div');
    unitElement.className = 'unit-item custom-unit';
    unitElement.draggable = true;
    unitElement.id = unitId;
    unitElement.dataset.unit = JSON.stringify({
        name: name.toUpperCase(), // 注册名转为大写
        displayName: displayName
    });

    unitElement.innerHTML = `
        <span class="unit-display">${displayName}</span>
        <span class="unit-name">${name.toUpperCase()}</span>
        <button class="delete-custom-unit" onclick="deleteCustomUnit(this.parentElement)">×</button>
    `;

    // 移除"暂无自定义单位"的提示
    const noCustomTip = document.getElementById('no-custom-tip');
    if (noCustomTip) {
        noCustomTip.remove();
    }

    // 添加到自定义单位容器
    customUnitsContainer.appendChild(unitElement);

    // 绑定拖拽事件
    bindCustomUnitDragEvents(unitElement);

    // 清空输入框
    nameInput.value = '';
    displayNameInput.value = '';

    showMessage('自定义单位添加成功');
}

// 显示批量添加自定义单位模态框
function showBatchAddModal() {
    // 创建模态框
    const modal = document.createElement('div');
    modal.className = 'batch-add-modal';
    modal.innerHTML = `
        <div class="batch-add-modal-content">
            <div class="batch-add-modal-header">
                <h3>批量添加自定义单位</h3>
                <button class="batch-add-modal-close-btn" onclick="closeBatchAddModal(this)">×</button>
            </div>
            <div class="batch-add-modal-body">
                <textarea class="batch-add-textarea" placeholder="请输入批量添加内容，每行一个单位\n格式：注册名=显示名\n例如：\nSOLDIER=步兵\nTANK=坦克"></textarea>
                <div class="batch-add-modal-buttons">
                    <button class="batch-add-cancel-btn" onclick="closeBatchAddModal(this)">取消</button>
                    <button class="batch-add-confirm-btn" onclick="processBatchAdd(this)">添加</button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

// 关闭批量添加模态框
function closeBatchAddModal(element) {
    const modal = element.closest('.batch-add-modal');
    if (modal) {
        document.body.removeChild(modal);
    }
}

// 处理批量添加
function processBatchAdd(element) {
    const modal = element.closest('.batch-add-modal');
    const textarea = modal.querySelector('.batch-add-textarea');
    const content = textarea.value.trim();

    if (!content) {
        showMessage('请输入要添加的内容', 'error');
        return;
    }

    // 解析输入内容
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const validUnits = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        const parts = line.split('=');

        if (parts.length !== 2) {
            showMessage(`第${i + 1}行格式错误，请使用"注册名=显示名"的格式`, 'error');
            return;
        }

        const name = parts[0].trim();
        const displayName = parts[1].trim();

        if (!name || !displayName) {
            showMessage(`第${i + 1}行格式错误，请确保注册名和显示名都不为空`, 'error');
            return;
        }

        validUnits.push({ name, displayName });
    }

    // 添加有效单位
    const customUnitsContainer = document.getElementById('custom-units');
    const noCustomTip = document.getElementById('no-custom-tip');

    // 移除"暂无自定义单位"的提示
    if (noCustomTip) {
        noCustomTip.remove();
    }

    for (const unit of validUnits) {
        const unitId = `custom-unit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        const unitElement = document.createElement('div');
        unitElement.className = 'unit-item custom-unit';
        unitElement.draggable = true;
        unitElement.id = unitId;
        unitElement.dataset.unit = JSON.stringify({
            name: unit.name.toUpperCase(), // 注册名转为大写
            displayName: unit.displayName
        });

        unitElement.innerHTML = `
            <span class="unit-display">${unit.displayName}</span>
            <span class="unit-name">${unit.name.toUpperCase()}</span>
            <button class="delete-custom-unit" onclick="deleteCustomUnit(this.parentElement)">×</button>
        `;

        customUnitsContainer.appendChild(unitElement);

        // 绑定拖拽事件
        bindCustomUnitDragEvents(unitElement);
    }

    // 关闭模态框
    closeBatchAddModal(modal);

    showMessage(`成功批量添加了${validUnits.length}个自定义单位`);
}

// 绑定自定义单位拖拽事件
function bindCustomUnitDragEvents(element) {
    element.addEventListener('dragstart', function (e) {
        e.dataTransfer.setData('application/json', this.dataset.unit);
        this.classList.add('dragging-source');
    });

    element.addEventListener('dragend', function (e) {
        this.classList.remove('dragging-source');
    });
}

// 为特定队列绑定自定义单位拖拽
function bindCustomUnitToQueue(queueId) {
    const customUnitItems = document.querySelectorAll('#custom-units .unit-item');
    const unitList = document.getElementById(`unit-list-${queueId}`);
    const queueContent = document.querySelector(`#${queueId} .queue-content`);

    if (!queueContent) return;

    customUnitItems.forEach(item => {
        // 移除之前的事件监听器（避免重复绑定）
        const clone = item.cloneNode(true);
        item.parentNode.replaceChild(clone, item);

        clone.addEventListener('dragstart', function (e) {
            e.dataTransfer.setData('application/json', this.dataset.unit);
            this.classList.add('dragging-source');
        });

        clone.addEventListener('dragend', function (e) {
            this.classList.remove('dragging-source');
        });
    });
}

// 删除自定义单位
function deleteCustomUnit(element) {
    if (element && element.parentNode) {
        element.parentNode.removeChild(element);

        // 检查是否还有自定义单位，如果没有则显示提示
        const customUnitsContainer = document.getElementById('custom-units');
        if (customUnitsContainer && customUnitsContainer.children.length === 0) {
            customUnitsContainer.innerHTML = '<div class="no-custom-units" id="no-custom-tip">暂无自定义单位，请手动添加</div>';
        }
    }
}

// 显示消息提示（增强版）
function showMessage(message, type = 'success') {
    // 创建消息元素
    const msgDiv = document.createElement('div');
    msgDiv.className = `message-toast ${type}`;
    msgDiv.textContent = message;

    // 添加到页面
    document.body.appendChild(msgDiv);

    // 3秒后自动移除
    setTimeout(() => {
        if (msgDiv.parentNode) {
            msgDiv.parentNode.removeChild(msgDiv);
        }
    }, 3000);
}


// 单位区域折叠功能
function toggleUnitSection(sectionType, skipAnimation = false) {
    const section = sectionType === 'builtin'
        ? document.getElementById('builtin-units')
        : document.getElementById('custom-units');

    const formSection = document.querySelector('.add-custom-unit-form');
    const btn = document.querySelector(`[onclick="toggleUnitSection('${sectionType}')"]`);

    if (!section || !btn) return;

    if (section.style.display === 'none') {
        section.style.display = 'block';
        // 如果是自定义单位区域，同时显示添加表单
        if (sectionType === 'custom' && formSection) {
            formSection.classList.add('expanded');
        }
        btn.textContent = '▼';
        removeFromCollapsedState(sectionType);
    } else {
        section.style.display = 'none';
        // 如果是自定义单位区域，同时隐藏添加表单
        if (sectionType === 'custom' && formSection) {
            formSection.classList.remove('expanded');
        }
        btn.textContent = '▶';
        addToCollapsedState(sectionType);
    }

    // 如果需要跳过动画（初始化时）
    if (skipAnimation) {
        section.style.transition = 'none';
        void section.offsetHeight; // 触发重排，使样式立即生效
        section.style.removeProperty('transition');
    }
}

// 初始化单位区域折叠功能
function initUnitSections() {
    // 内置单位默认展开
    const builtinSection = document.getElementById('builtin-units');
    const builtinBtn = document.querySelector('[onclick="toggleUnitSection(\'builtin\')"]');
    if (builtinSection && builtinBtn) {
        builtinSection.style.display = 'block';
        builtinBtn.textContent = '▼';
    }

    // 自定义单位也默认展开
    const customSection = document.getElementById('custom-units');
    const customBtn = document.querySelector('[onclick="toggleUnitSection(\'custom\')"]');
    const formSection = document.querySelector('.add-custom-unit-form');
    if (customSection && customBtn) {
        customSection.style.display = 'block';
        customBtn.textContent = '▼';
        // 同时显示添加自定义单位的表单
        if (formSection) {
            formSection.classList.add('expanded');
        }
    }

    // 检查是否有折叠状态记录
    const collapsedSections = JSON.parse(localStorage.getItem('collapsedUnitSections') || '[]');
    collapsedSections.forEach(section => {
        toggleUnitSection(section, true); // 初始化时不触发动画
    });
}

// 添加到折叠状态记录
function addToCollapsedState(sectionType) {
    const collapsedSections = JSON.parse(localStorage.getItem('collapsedUnitSections') || '[]');
    if (!collapsedSections.includes(sectionType)) {
        collapsedSections.push(sectionType);
        localStorage.setItem('collapsedUnitSections', JSON.stringify(collapsedSections));
    }
}

// 从折叠状态记录中移除
function removeFromCollapsedState(sectionType) {
    let collapsedSections = JSON.parse(localStorage.getItem('collapsedUnitSections') || '[]');
    collapsedSections = collapsedSections.filter(item => item !== sectionType);
    localStorage.setItem('collapsedUnitSections', JSON.stringify(collapsedSections));
}

// 绑定内置单位拖拽（支持精确位置插入）- 改进版
function bindBuiltinDrag(queueId) {
    const builtinItems = document.querySelectorAll('#builtin-units .unit-item');
    const unitList = document.getElementById(`unit-list-${queueId}`);
    const dropHint = document.getElementById(`drop-hint-${queueId}`);
    const queueContent = document.querySelector(`#${queueId} .queue-content`);

    builtinItems.forEach(item => {
        item.addEventListener('dragstart', function (e) {
            e.dataTransfer.setData('application/json', this.dataset.unit);
            this.classList.add('dragging-source');
        });

        item.addEventListener('dragend', function (e) {
            this.classList.remove('dragging-source');
        });
    });

    // 拖拽进入队列内容区域
    queueContent.addEventListener('dragenter', function (e) {
        e.preventDefault();
        this.classList.add('drag-over-content');
        // 只有在列表为空时才显示提示
        if (dropHint && unitList.querySelectorAll('.unit-row').length === 0) {
            dropHint.style.display = 'block';
        }
    });

    // 拖拽悬停处理
    queueContent.addEventListener('dragover', function (e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';

        // 检查是否在表格行上
        const row = e.target.closest('.unit-row');
        if (row) {
            clearAllHighlights(unitList);
            highlightDropPosition(row, e);
        }
    });

    // 拖拽离开
    queueContent.addEventListener('dragleave', function (e) {
        if (!this.contains(e.relatedTarget)) {
            this.classList.remove('drag-over-content');
            clearAllHighlights(unitList);
            // 只有当列表真正为空时才显示提示
            if (dropHint && unitList.querySelectorAll('.unit-row').length === 0) {
                dropHint.style.display = 'block';
            }
        }
    });

    // 放置处理 - 绑定到整个队列内容区域
    queueContent.addEventListener('drop', function (e) {
        e.preventDefault();
        this.classList.remove('drag-over-content');

        try {
            const unitDataJson = e.dataTransfer.getData('application/json');
            if (!unitDataJson) {
                console.warn("没有获取到拖拽数据");
                return;
            }

            const unitData = JSON.parse(unitDataJson);
            const unitId = `unit-${unitCounter++}`;

            const row = document.createElement('tr');
            row.className = 'unit-row';
            row.id = unitId;
            row.draggable = true;
            row.innerHTML = `
                        <td class="editable-cell editable-field" onclick="editCell(this)">0</td>
                        <td class="editable-cell readonly-field">${unitData.name.toUpperCase()}</td>
                        <td class="editable-cell readonly-field">${unitData.displayName}</td>
                        <td class="editable-cell editable-field" onclick="editCell(this)">1</td>
                        <td class="editable-cell editable-field" onclick="editCell(this)">1</td>
                        <td>
                            <button class="btn delete" onclick="deleteUnit('${unitId}')">删除</button>
                        </td>
                    `;

            // 确定插入位置
            const targetRow = e.target.closest('.unit-row');
            if (targetRow && unitList.contains(targetRow)) {
                const rect = targetRow.getBoundingClientRect();
                const insertBefore = e.clientY < rect.top + rect.height / 2;

                if (insertBefore) {
                    unitList.insertBefore(row, targetRow);
                } else {
                    unitList.insertBefore(row, targetRow.nextSibling);
                }
            } else {
                // 如果没有目标行或不在tbody内，添加到末尾
                unitList.appendChild(row);
            }

            bindUnitDragEvents(row, queueId);

            // 隐藏提示文本（列表不再为空）
            if (dropHint) {
                dropHint.style.display = 'none';
            }

        } catch (error) {
            console.error("解析拖拽数据失败:", error);
        }

        clearAllHighlights(unitList);
    });
}

// 初始化队列拖拽排序
function initQueueDragSort(queueId) {
    const unitList = document.getElementById(`unit-list-${queueId}`);

    unitList.addEventListener('dragover', function (e) {
        e.preventDefault();
        const row = e.target.closest('.unit-row');
        if (row) {
            clearAllHighlights(unitList);
            highlightDropPosition(row, e);
        }
    });

    unitList.addEventListener('dragleave', function (e) {
        if (!this.contains(e.relatedTarget)) {
            clearAllHighlights(unitList);
        }
    });

    unitList.addEventListener('drop', function (e) {
        e.preventDefault();
        const draggedId = e.dataTransfer.getData('text/plain');
        const draggedRow = document.getElementById(draggedId);
        const targetRow = e.target.closest('.unit-row');

        if (draggedRow && targetRow && draggedRow !== targetRow) {
            const rect = targetRow.getBoundingClientRect();
            const insertBefore = e.clientY < rect.top + rect.height / 2;

            if (insertBefore) {
                this.insertBefore(draggedRow, targetRow);
            } else {
                this.insertBefore(draggedRow, targetRow.nextSibling);
            }
        }

        clearAllHighlights(unitList);
    });
}

// 绑定单位行拖拽事件
function bindUnitDragEvents(unitRow, queueId) {
    unitRow.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", unitRow.id);
        // 添加拖拽视觉反馈
        unitRow.style.opacity = "0.7";
        unitRow.style.transform = "scale(1.02)";
    });

    unitRow.addEventListener("dragend", (e) => {
        // 移除拖拽视觉反馈
        unitRow.style.opacity = "";
        unitRow.style.transform = "";
        // 清除所有拖拽高亮
        document.querySelectorAll("tr").forEach(el => el.classList.remove("drag-over"));
    });
}

// 辅助函数：清除所有高亮
function clearAllHighlights(container) {
    container.querySelectorAll('.unit-row').forEach(row => {
        row.classList.remove('drag-over-above', 'drag-over-below');
    });
}

// 辅助函数：高亮放置位置
function highlightDropPosition(targetRow, event) {
    const rect = targetRow.getBoundingClientRect();
    if (event.clientY < rect.top + rect.height / 2) {
        targetRow.classList.add('drag-over-above');
    } else {
        targetRow.classList.add('drag-over-below');
    }
}


// 初始化第一个队列
addQueue();

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function () {
    // 初始化主题
    initTheme();

    // 初始化单位区域折叠功能
    initUnitSections();

    // 初始化内置单位（从接口获取）
    renderBuiltinUnits();

    // 初始化键盘快捷键
    initKeyboardShortcuts();
});

// 初始化主题
function initTheme() {
    // 检查本地存储的主题设置
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.add('dark-theme'); // 默认暗色主题
    }
}

// 初始化键盘快捷键
function initKeyboardShortcuts() {
    document.addEventListener('keydown', function (e) {
        // Ctrl+S 保存
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            // 如果同时按下Shift键，则强制使用新位置
            saveData(e.shiftKey);
        }
        // Ctrl+O 加载
        if (e.ctrlKey && e.key === 'o') {
            e.preventDefault();
            loadData();
        }
        // Ctrl+M 生成配置
        if (e.ctrlKey && e.key === 'm') {
            e.preventDefault();
            generateConfig();
        }
    });
}


// 获取内置单位数据
async function fetchBuiltinUnits() {
    // 这里可以替换成真实的API接口
    // 模拟API请求
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                { name: "E1", displayName: "美国大兵" },
                { name: "E2", displayName: "动员兵" },
                { name: "SHK", displayName: "磁爆步兵" },
                { name: "ENGINEER", displayName: "工程师" },
                { name: "JUMPJET", displayName: "火箭飞行兵" },
                { name: "GHOST", displayName: "海豹部队" },
                { name: "YURI", displayName: "尤里複制人" },
                { name: "IVAN", displayName: "疯狂伊文" },
                { name: "DESO", displayName: "辐射工兵" },
                { name: "DOG", displayName: "警犬" },
                { name: "CIV1", displayName: "平民" },
                { name: "CIV2", displayName: "平民" },
                { name: "CIV3", displayName: "平民" },
                { name: "CTECH", displayName: "技师" },
                { name: "WEEDGUY", displayName: "化学兵" },
                { name: "CLEG", displayName: "超时空军团兵" },
                { name: "SPY", displayName: "间谍" },
                { name: "CCOMAND", displayName: "超时空突击队" },
                { name: "PTROOP", displayName: "心灵突击队" },
                { name: "CIVAN", displayName: "超时空伊文" },
                { name: "YURIPR", displayName: "尤里X" },
                { name: "SNIPE", displayName: "狙击手" },
                { name: "COW", displayName: "乳牛" },
                { name: "ALL", displayName: "鳄鱼" },
                { name: "TANY", displayName: "谭雅" },
                { name: "FLAKT", displayName: "防空步兵" },
                { name: "TERROR", displayName: "恐怖份子" },
                { name: "SENGINEER", displayName: "工程师" },
                { name: "ADOG", displayName: "警犬" },
                { name: "VLADIMIR", displayName: "平民" },
                { name: "PENTGEN", displayName: "平民" },
                { name: "PRES", displayName: "总统" },
                { name: "SSRV", displayName: "终极保镖" },
                { name: "CIVA", displayName: "平民" },
                { name: "CIVB", displayName: "平民" },
                { name: "CIVC", displayName: "平民" },
                { name: "CIVBBP", displayName: "平民" },
                { name: "CIVBFM", displayName: "平民" },
                { name: "CIVBF", displayName: "平民" },
                { name: "CIVBTM", displayName: "平民" },
                { name: "CIVSFM", displayName: "平民" },
                { name: "CIVSF", displayName: "平民" },
                { name: "CIVSTM", displayName: "平民" },
                { name: "POLARB", displayName: "北极熊" },
                { name: "JOSH", displayName: "猴子" },
                { name: "YENGINEER", displayName: "工程师" },
                { name: "GGI", displayName: "重装大兵" },
                { name: "INIT", displayName: "尤里新兵" },
                { name: "BORIS", displayName: "菁英战斗兵" },
                { name: "BRUTE", displayName: "狂兽人" },
                { name: "VIRUS", displayName: "病毒狙击手" },
                { name: "CLNT", displayName: "Westwood 之星" },
                { name: "ARND", displayName: "魔鬼终结者" },
                { name: "STLN", displayName: "蓝波" },
                { name: "CAML", displayName: "骆驼" },
                { name: "EINS", displayName: "爱因斯坦" },
                { name: "MUMY", displayName: "木乃伊" },
                { name: "RMNV", displayName: "洛马诺夫总理" },
                { name: "LUNR", displayName: "登月火箭员" },
                { name: "DNOA", displayName: "暴龙" },
                { name: "DNOB", displayName: "腕龙" },
                { name: "SLAV", displayName: "奴隶" },
                { name: "WWLF", displayName: "木乃伊" },
                { name: "YDOG", displayName: "警犬" },
                { name: "YADOG", displayName: "警犬" },
                { name: "AMCV", displayName: "盟军机动基地车" },
                { name: "HARV", displayName: "武装採矿车" },
                { name: "APOC", displayName: "天启坦克" },
                { name: "HTNK", displayName: "犀牛坦克" },
                { name: "SAPC", displayName: "装甲运兵船" },
                { name: "CAR", displayName: "汽车" },
                { name: "BUS", displayName: "校车" },
                { name: "WINI", displayName: "休旅车" },
                { name: "PICK", displayName: "小货车" },
                { name: "MTNK", displayName: "灰熊坦克" },
                { name: "HORV", displayName: "武装採矿车" },
                { name: "TRUCKA", displayName: "卡车" },
                { name: "TRUCKB", displayName: "卡车（载货）" },
                { name: "CARRIER", displayName: "航空母舰" },
                { name: "V3", displayName: "V3 火箭发射车" },
                { name: "ZEP", displayName: "基洛夫空艇" },
                { name: "DRON", displayName: "恐怖机器人" },
                { name: "HTK", displayName: "防空履带车" },
                { name: "DEST", displayName: "驱逐舰" },
                { name: "SUB", displayName: "颱风级攻击潜艇" },
                { name: "AEGIS", displayName: "神盾巡洋舰" },
                { name: "LCRF", displayName: "两栖运输艇" },
                { name: "DRED", displayName: "无畏级战舰" },
                { name: "SHAD", displayName: "夜鹰直昇机" },
                { name: "SQD", displayName: "巨型乌贼" },
                { name: "DLPH", displayName: "海豚" },
                { name: "SMCV", displayName: "苏联机动基地车" },
                { name: "TNKD", displayName: "坦克杀手" },
                { name: "HOWI", displayName: "榴弹砲" },
                { name: "TTNK", displayName: "磁能坦克" },
                { name: "HIND", displayName: "雌鹿运输直昇机" },
                { name: "LTNK", displayName: "狂风坦克" },
                { name: "CMON", displayName: "超时空採矿车" },
                { name: "CMIN", displayName: "超时空採矿车" },
                { name: "SREF", displayName: "光稜坦克" },
                { name: "XCOMET", displayName: "位置标定器" },
                { name: "HYD", displayName: "海蝎" },
                { name: "MGTK", displayName: "幻影坦克" },
                { name: "FV", displayName: "多功能步兵战斗车" },
                { name: "DeathDummy", displayName: "" },
                { name: "VLAD", displayName: "维拉迪摩指挥舰" },
                { name: "DTRUCK", displayName: "自爆卡车" },
                { name: "PROPA", displayName: "宣传车" },
                { name: "CONA", displayName: "挖掘机" },
                { name: "COP", displayName: "警车" },
                { name: "EUROC", displayName: "汽车" },
                { name: "LIMO", displayName: "豪华轿车" },
                { name: "STANG", displayName: "汽车" },
                { name: "SUVB", displayName: "汽车" },
                { name: "SUVW", displayName: "汽车" },
                { name: "TAXI", displayName: "计程车" },
                { name: "PTRUCK", displayName: "小货车" },
                { name: "CRUISE", displayName: "游轮" },
                { name: "TUG", displayName: "拖船" },
                { name: "CDEST", displayName: "海岸巡防艇" },
                { name: "YHVR", displayName: "装甲运兵船" },
                { name: "PCV", displayName: "尤里机动基地车" },
                { name: "SMIN", displayName: "奴隶矿场" },
                { name: "SMON", displayName: "超时空採矿车（未装载）" },
                { name: "YCAB", displayName: "黄色计程车" },
                { name: "YTNK", displayName: "盖特机砲坦克" },
                { name: "BFRT", displayName: "战斗要塞" },
                { name: "TELE", displayName: "磁电坦克" },
                { name: "CAOS", displayName: "神经突击车" },
                { name: "DDBX", displayName: "巴士" },
                { name: "BCAB", displayName: "黑色计程车" },
                { name: "BSUB", displayName: "雷鸣攻击潜舰" },
                { name: "SCHP", displayName: "武装直升机" },
                { name: "JEEP", displayName: "卡车" },
                { name: "MIND", displayName: "精神控制车" },
                { name: "DISK", displayName: "雷射幽浮" },
                { name: "UTNK", displayName: "ZZZ Not Used" },
                { name: "ROBO", displayName: "遥控坦克" },
                { name: "SCHD", displayName: "武装直升机" },
                { name: "DOLY", displayName: "摄影车" },
                { name: "CBLC", displayName: "电车" },
                { name: "FTRK", displayName: "救火车" },
                { name: "AMBU", displayName: "救护车" },
                { name: "CIVP", displayName: "民航机" },
                { name: "ORCA", displayName: "入侵者战机" },
                { name: "HORNET", displayName: "黄蜂" },
                { name: "V3ROCKET", displayName: "V3 火箭" },
                { name: "ASW", displayName: "鹗式运输机" },
                { name: "DMISL", displayName: "飞弹" },
                { name: "PDPLANE", displayName: "运输机" },
                { name: "BEAG", displayName: "黑鹰战机" },
                { name: "CARGOPLANE", displayName: "运输机" },
                { name: "BPLN", displayName: "米格战机" },
                { name: "SPYP", displayName: "侦察机" },
                { name: "CMISL", displayName: "飞弹" },
            ]);
        }, 100); // 模拟网络延迟
    });
}

// 渲染内置单位到页面
async function renderBuiltinUnits() {
    try {
        const builtinUnits = await fetchBuiltinUnits();
        const builtinContainer = document.getElementById('builtin-units');

        // 清空现有内容
        builtinContainer.innerHTML = '';

        // 生成单位元素
        builtinUnits.forEach(unit => {
            const unitItem = document.createElement('div');
            unitItem.className = 'unit-item';
            unitItem.draggable = true;
            unitItem.setAttribute('data-unit', JSON.stringify({
                name: unit.name.toUpperCase(), // 注册名转为大写
                displayName: unit.displayName
            }));
            unitItem.innerHTML = `
                <span class="unit-display">${unit.displayName}</span>
                <span class="unit-name">${unit.name.toUpperCase()}</span>
            `;

            builtinContainer.appendChild(unitItem);
        });

        // 重新绑定拖拽事件
        initBuiltinUnitDrag();
    } catch (error) {
        console.error('加载内置单位失败:', error);
        showMessage('加载内置单位失败', 'error');
    }
}

// 初始化内置单位拖拽功能
function initBuiltinUnitDrag() {
    // 为所有内置单位绑定拖拽事件
    const builtinItems = document.querySelectorAll('#builtin-units .unit-item');
    builtinItems.forEach(item => {
        // 移除之前的事件监听器（避免重复绑定）
        const clone = item.cloneNode(true);
        item.parentNode.replaceChild(clone, item);

        clone.addEventListener('dragstart', function (e) {
            e.dataTransfer.setData('application/json', this.dataset.unit);
            this.classList.add('dragging-source');
        });

        clone.addEventListener('dragend', function (e) {
            this.classList.remove('dragging-source');
        });
    });
}

function collectAllData() {
    const queues = [];
    const queueElements = document.querySelectorAll('.queue-container');

    queueElements.forEach(queueElement => {
        const queueId = queueElement.id;
        const queueTitle = queueElement.querySelector('.queue-title').textContent.trim();

        // 获取刷兵点值（去掉"刷兵点: "前缀）
        const spawnPointText = queueElement.querySelector('.queue-spawn-point').textContent;
        const spawnPoint = parseInt(spawnPointText.replace('刷兵点: ', '')) || 0;

        // 获取刷兵方式（去掉"刷兵方式: "前缀）
        const spawnMethodElement = queueElement.querySelector('.queue-spawn-method');
        let spawnMethod = "直接刷出";
        if (spawnMethodElement) {
            const spawnMethodText = spawnMethodElement.textContent;
            spawnMethod = spawnMethodText.replace('刷兵方式: ', '');
        }

        // 获取行动方式（去掉"行动方式: "前缀）
        const actionModeElement = queueElement.querySelector('.queue-action-mode');
        let actionMode = "自动寻敌";
        if (actionModeElement) {
            const actionModeText = actionModeElement.textContent;
            actionMode = actionModeText.replace('行动方式: ', '');
        }

        // 获取标记点（去掉"标记点: "前缀）
        const waypointElement = queueElement.querySelector('.queue-waypoint');
        let waypoint = 0;
        if (waypointElement) {
            const waypointText = waypointElement.textContent;
            waypoint = parseInt(waypointText.replace('标记点: ', '')) || 0;
        }

        // 获取所属方（去掉"所属方: "前缀）
        const ownerElement = queueElement.querySelector('.queue-owner');
        let owner = "A";
        if (ownerElement) {
            const ownerText = ownerElement.textContent;
            owner = ownerText.replace('所属方: ', '');
        }

        const isCollapsed = queueElement.classList.contains('collapsed');

        const units = [];
        const unitRows = queueElement.querySelectorAll('.unit-row');

        unitRows.forEach(row => {
            const cells = row.querySelectorAll('td');
            if (cells.length >= 5) {
                units.push({
                    spawnTime: cells[0].textContent.trim(),
                    name: cells[1].textContent.trim(),
                    displayName: cells[2].textContent.trim(),
                    count: cells[3].textContent.trim(),
                    level: cells[4].textContent.trim()
                });
            }
        });

        queues.push({
            id: queueId,
            title: queueTitle,
            spawnPoint: spawnPoint || 0,  // 默认值为0
            spawnMethod: spawnMethod,     // 刷兵方式
            actionMode: actionMode,       // 行动方式
            waypoint: waypoint || 0,      // 标记点
            owner: owner,                 // 所属方
            collapsed: isCollapsed,
            units: units
        });
    });

    // 收集自定义单位数据
    const customUnits = [];
    const customUnitElements = document.querySelectorAll('#custom-units .unit-item');
    customUnitElements.forEach(item => {
        try {
            const unitData = JSON.parse(item.dataset.unit);
            customUnits.push(unitData);
        } catch (e) {
            console.warn('无法解析自定义单位数据:', item);
        }
    });

    return {
        queueCounter: queueCounter,
        timestamp: new Date().toISOString(),
        queues: queues,
        customUnits: customUnits,
        version: '1.0'
    };
}


async function saveData(forceNewLocation = false) {
    const saveBtn = document.getElementById('saveBtn');

    try {
        // 检查是否有数据可以保存
        const queueCount = document.querySelectorAll('.queue-container').length;
        if (queueCount === 0) {
            showStatusMessage('当前没有任何队列数据可以保存！', 'warning');
            return;
        }

        // 设置按钮为保存状态
        saveBtn.classList.add('saving');
        saveBtn.disabled = true;
        saveBtn.innerHTML = '保存中...';

        // 收集数据
        const data = collectAllData();

        // 转换为JSON字符串
        const jsonData = JSON.stringify(data, null, 4);

        // 检查浏览器支持
        if ('showSaveFilePicker' in window) {
            // 如果强制要求新位置或者没有之前的位置，则每次都询问用户
            if (forceNewLocation || !window.savedFileHandle) {
                // 创建新的文件保存对话框
                const options = {
                    id: 'queue_data',
                    types: [
                        {
                            description: '刷兵工具数据文件',
                            accept: {
                                'application/json': ['.json']
                            }
                        }
                    ],
                    suggestedName: `刷兵数据_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.json`
                };

                const fileHandle = await window.showSaveFilePicker(options);

                // 创建可写流
                const writable = await fileHandle.createWritable();

                // 写入数据
                await writable.write(jsonData);

                // 关闭流
                await writable.close();

                // 将文件句柄保存到全局变量，以便后续自动保存使用
                window.savedFileHandle = fileHandle;

                // 保存文件句柄信息到本地存储
                try {
                    const fileInfo = {
                        name: fileHandle.name,
                        isFile: fileHandle.isFile,
                        kind: fileHandle.kind
                    };
                    localStorage.setItem('savedFileInfo', JSON.stringify(fileInfo));
                } catch (e) {
                    console.warn('无法保存文件句柄信息:', e);
                }

                showStatusMessage('数据已保存到新位置！', 'success');
            } else {
                // 使用已有的文件句柄保存
                const writable = await window.savedFileHandle.createWritable();
                await writable.write(jsonData);
                await writable.close();
                showStatusMessage('数据已保存到之前位置！', 'success');
            }
        } else {
            // 降级到传统下载方式
            saveWithDownload(jsonData);
            showStatusMessage('数据已下载！', 'success');
        }

    } catch (error) {
        console.error('保存失败:', error);
        if (error.name !== 'AbortError') {
            showStatusMessage('保存失败: ' + error.message, 'error');
        }
    } finally {
        // 恢复按钮状态
        saveBtn.classList.remove('saving');
        saveBtn.disabled = false;
        saveBtn.innerHTML = '保存数据<span class="shortcut-hint">(Ctrl+S)</span>';
    }
}



// 生成配置功能
async function generateConfig() {
    const generateBtn = document.getElementById('generateConfigBtn');

    try {
        // 设置按钮为生成状态
        generateBtn.classList.add('saving');
        generateBtn.disabled = true;
        generateBtn.innerHTML = '生成中...';

        // 收集当前数据
        const data = collectAllData();

        // TODO: 在这里实现您的生成算法
        // 示例：简单的配置生成
        const config = await generateConfiguration(data);

        // 转换为INI格式字符串
        const configIni = convertToIniFormat(config);

        // 检查是否已有保存位置，决定是否需要用户选择
        if (window.generatedConfigFileHandle) {
            // 第二次及以后保存，使用之前的位置
            await saveGeneratedConfigAuto(configIni, window.generatedConfigFileHandle);
            showStatusMessage('配置已自动保存到之前位置！', 'success');
        } else {
            // 第一次保存，需要用户选择位置
            const fileHandle = await saveGeneratedConfig(configIni, 'ini');
            if (fileHandle) {
                // 保存文件句柄供后续使用
                window.generatedConfigFileHandle = fileHandle;
                showStatusMessage('配置生成成功！已保存到指定位置', 'success');
            }
        }

    } catch (error) {
        console.error('生成配置失败:', error);
        if (error.name !== 'AbortError') {
            showStatusMessage('生成配置失败: ' + error.message, 'error');
        }
    } finally {
        // 恢复按钮状态
        generateBtn.classList.remove('saving');
        generateBtn.disabled = false;
        generateBtn.innerHTML = '生成配置<span class="shortcut-hint">(Ctrl+M)</span>';
    }
}


/**
 * 将十进制数字转换为A-Z字母表示法
 * 类似Excel列名的转换方式
 * @param {number} num - 要转换的十进制数字（从1开始）
 * @returns {string} 对应的字母表示
 */
function decimalToLetters(num) {
    if (num <= 0) {
        throw new Error('输入必须是正整数');
    }

    let result = '';
    let temp = num;

    while (temp > 0) {
        // 因为A对应1而不是0，所以需要减1
        temp--;
        // 获取当前位的字符
        const char = String.fromCharCode(65 + (temp % 26));
        result = char + result;
        // 继续处理高位
        temp = Math.floor(temp / 26);
    }

    return result;
}

// 生成配置的核心算法（待实现）
async function generateConfiguration(data) {

    var StartID = 2000000;
    var getID = function () {
        return (StartID++).toString().padStart(8, '0');
    };

    // 特遣部队
    var TaskForcesCount = 0;
    var TaskForces = {};
    var TaskForceEntries = {};

    // 脚本
    var ScriptsCount = 0;
    var ScriptTypes = {};
    var ScriptTypeEntries = {};

    // 作战小队
    var TeamTypesCount = 0;
    var TeamTypes = {};
    var TeamTypeEntries = {};

    // 触发器
    var Tags = {};
    var Triggers = {};
    var Events = {};
    var Actions = [];

    // 示例：基于队列数据生成简单配置
    data.queues.forEach((queue) => {
        var ScriptID = getID();
        ScriptTypes[ScriptsCount++] = ScriptID;

        switch (queue.actionMode) {
            case "自动寻敌":
                ScriptTypeEntries[ScriptID] = {
                    "0": "11,15",
                    Name: "script_" + queue.id,
                };
                break;
            case "进攻标记点":
                ScriptTypeEntries[ScriptID] = {
                    "0": `1,${queue.waypoint}`,
                    // "0": `3,${queue.waypoint}`,
                    // "1": `1,${queue.waypoint}`,
                    Name: "script_" + queue.id,
                };
                break;
            case "巡逻至标记点":
                ScriptTypeEntries[ScriptID] = {
                    "0": `16,${queue.waypoint}`,
                    Name: "script_" + queue.id,
                };
            break;
        }

        // 将 queue.spawnPoint 转换成 A-Z
        var Waypoint = decimalToLetters(queue.spawnPoint + 1);
        queue.units.map(unit => {

            // 创建特遣部队
            var TaskForceID = getID();
            TaskForces[TaskForcesCount] = TaskForceID
            TaskForceEntries[TaskForceID] = {
                "0": unit.count + ',' + unit.name,
                "Name": "tf" + TaskForcesCount.toString().padStart(4, '0'),
                "Group": "-1"
            };
            TaskForcesCount++;

            // 创建作战小队
            var TeamID = getID();
            TeamTypes[TeamTypesCount] = TeamID;
            var TeamTypeEntry = {
                Max: "5",
                Full: "no",
                Name: "team_" + TeamTypesCount.toString().padStart(4, '0'),
                Group: "-1",
                House: `<Player @ ${queue.owner}>`,
                Script: ScriptID,
                Whiner: "no",
                Droppod: "no",
                Suicide: "no",
                Loadable: "no",
                Prebuild: "no",
                Priority: "5",
                Waypoint: Waypoint,
                Annoyance: "no",
                IonImmune: "no",
                Recruiter: "no",
                Reinforce: "no",
                TaskForce: TaskForceID,
                TechLevel: "0",
                Aggressive: "no",
                Autocreate: "no",
                GuardSlower: "no",
                OnTransOnly: "no",
                AvoidThreats: "no",
                LooseRecruit: "no",
                VeteranLevel: unit.level,
                IsBaseDefense: "no",
                UseTransportOrigin: "yes",
                MindControlDecision: "0",
                OnlyTargetHouseEnemy: "no",
                TransportsReturnOnUnload: "no",
                AreTeamMembersRecruitable: "no"
            };

            switch (queue.spawnMethod) {
                case "空投":
                    TeamTypeEntry.Droppod = "yes";
                    TeamTypeEntry.TransportWaypoint = Waypoint;
                    break;

                case "直接刷出":

                    break;

                case "超时空传送":
                    break;

            }

            TeamTypeEntries[TeamID] = TeamTypeEntry;
            TeamTypesCount++;

            // 创建触发器
            var TriggerID = getID();
            var TagID = getID();
            Tags[TagID] = `0,Tag_${TriggerID},${TriggerID}`;
            Triggers[TriggerID] = `Special,<none>,shuabing_${TeamID},0,1,1,1,0`;
            Events[TriggerID] = `1,13,0,${unit.spawnTime}`;
            switch (queue.spawnMethod) {
                case "空投":
                case "直接刷出":
                    Actions[TriggerID] = `1,80,1,${TeamID},0,0,0,0,${Waypoint}`
                    break;
                case "超时空传送":
                    Actions[TriggerID] = `1,107,1,${TeamID},0,0,0,0,${Waypoint}`
                    break;

            }

        })
    });

    // 返回生成的配置
    return {
        TaskForces,
        ...TaskForceEntries,
        ScriptTypes,
        ...ScriptTypeEntries,
        TeamTypes,
        ...TeamTypeEntries,
        Tags,
        Triggers,
        Events,
        Actions
    };
}

// 将配置对象转换为INI格式字符串
function convertToIniFormat(config) {
    let iniContent = '';

    // 处理其他自定义配置
    for (const [section, values] of Object.entries(config)) {
        iniContent += `[${section}]\n`;
        for (const [key, value] of Object.entries(values)) {
            iniContent += `${key}=${value}\n`;
        }
        iniContent += `\n`;
    }

    return iniContent;
}

// 自动保存生成的配置文件（使用已有的文件句柄）
async function saveGeneratedConfigAuto(configContent, fileHandle) {
    try {
        if (fileHandle && 'createWritable' in fileHandle) {
            // 使用已有的文件句柄进行写入
            const writable = await fileHandle.createWritable();
            await writable.write(configContent);
            await writable.close();
        } else {
            // 如果没有有效的文件句柄，回退到手动选择模式
            throw new Error('无效的文件句柄');
        }
    } catch (error) {
        console.error('自动保存失败:', error);
        throw error;
    }
}

// 保存生成的配置文件（首次保存，需要用户选择位置）
async function saveGeneratedConfig(configContent, format = 'ini') {
    try {
        const fileExtension = format === 'ini' ? '.ini' : '.json';
        const mimeType = format === 'ini' ? 'text/plain' : 'application/json';
        const description = format === 'ini' ? 'INI配置文件' : 'JSON配置文件';

        if ('showSaveFilePicker' in window) {
            // 使用现代文件系统API
            const options = {
                id: 'generateConfig',
                types: [
                    {
                        description: description,
                        accept: {
                            [mimeType]: [fileExtension]
                        }
                    }
                ],
                suggestedName: `刷兵配置_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}${fileExtension}`
            };

            const fileHandle = await window.showSaveFilePicker(options);
            const writable = await fileHandle.createWritable();
            await writable.write(configContent);
            await writable.close();

            // 返回文件句柄供后续使用
            return fileHandle;

        } else {
            // 降级到传统下载方式
            const blob = new Blob([configContent], { type: mimeType });
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = `刷兵配置_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}${fileExtension}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            // 清理URL对象
            setTimeout(() => URL.revokeObjectURL(url), 100);

            // 传统方式下返回null
            return null;
        }

    } catch (error) {
        if (error.name !== 'AbortError') {
            throw error;
        }
        // 用户取消保存是正常情况
        return null;
    }
}

window.addEventListener('beforeunload', function (e) {
    if (window.savedFileHandle) {
        console.log('页面即将关闭，如有更改请记得保存');
    }
});

async function saveWithFileSystemAPI(jsonData) {
    try {
        // 如果已经有保存过的文件句柄，直接写入
        if (window.savedFileHandle) {
            const writable = await window.savedFileHandle.createWritable();
            await writable.write(jsonData);
            await writable.close();
            console.log('已保存到之前选择的位置');
            return;
        }

        // 否则创建新的文件保存对话框
        const options = {
            id: 'queue_data',  // 使用固定的id来可能记住位置（取决于浏览器实现）
            types: [
                {
                    description: '刷兵工具数据文件',
                    accept: {
                        'application/json': ['.json']
                    }
                }
            ],
            suggestedName: `刷兵数据_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.json`
        };

        // 显示文件保存对话框
        const fileHandle = await window.showSaveFilePicker(options);

        // 创建可写流
        const writable = await fileHandle.createWritable();

        // 写入数据
        await writable.write(jsonData);

        // 关闭流
        await writable.close();

        // 将文件句柄保存到全局变量，以便后续自动保存使用
        window.savedFileHandle = fileHandle;

        // 保存文件句柄信息到本地存储（注意：不能直接存储句柄，只能存储相关信息）
        try {
            const fileInfo = {
                name: fileHandle.name,
                isFile: fileHandle.isFile,
                kind: fileHandle.kind
            };
            localStorage.setItem('savedFileInfo', JSON.stringify(fileInfo));
        } catch (e) {
            console.warn('无法保存文件句柄信息:', e);
        }

        console.log('已保存到用户选择的位置，下次将自动保存到这里');

    } catch (error) {
        if (error.name === 'AbortError') {
            // 用户取消保存，这是正常的
            console.log('用户取消了保存操作');
            return;
        }
        throw error;
    }
}

function saveWithDownload(jsonData) {
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `刷兵数据_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // 清理URL对象
    setTimeout(() => URL.revokeObjectURL(url), 100);
}

function showSaveIndicator() {
    const indicator = document.getElementById('saveIndicator');
    indicator.classList.add('show');

    setTimeout(() => {
        indicator.classList.remove('show');
    }, 2000);
}

function showStatusMessage(message, type = 'info') {
    const indicator = document.getElementById('saveIndicator');
    indicator.textContent = message;
    indicator.className = 'save-indicator';

    switch (type) {
        case 'success':
            indicator.classList.add('show');
            break;
        case 'warning':
            indicator.classList.add('show', 'warning');
            break;
        case 'error':
            indicator.classList.add('show', 'error');
            break;
    }

    setTimeout(() => {
        indicator.classList.remove('show', 'warning', 'error');
        indicator.textContent = '数据已保存！';
    }, 3000);
}


function validateData(data) {
    if (!data || typeof data !== 'object') {
        throw new Error('数据格式无效');
    }

    if (!Array.isArray(data.queues)) {
        throw new Error('队列数据格式错误');
    }

    // 验证每个队列
    data.queues.forEach((queue, index) => {
        if (!queue.id || !queue.title) {
            throw new Error(`队列 ${index + 1} 缺少必要信息`);
        }

        if (!Array.isArray(queue.units)) {
            throw new Error(`队列 ${queue.title} 的单位数据格式错误`);
        }

        // 验证每个单位
        queue.units.forEach((unit, unitIndex) => {
            if (!unit.hasOwnProperty('spawnTime') ||
                !unit.hasOwnProperty('name') ||
                !unit.hasOwnProperty('displayName') ||
                !unit.hasOwnProperty('count')) {
                throw new Error(`队列 ${queue.title} 中第 ${unitIndex + 1} 个单位数据不完整`);
            }
        });
    });

    return true;
}

function restoreData(data) {
    try {
        // 验证数据
        validateData(data);
        queueCounter = data.queueCounter;

        // 清空现有队列
        document.querySelectorAll('.queue-container').forEach(el => el.remove());

        // 恢复队列数据
        data.queues.forEach(queueData => {
            // 创建新队列，传入保存的参数（包括刷兵方式、行动方式、标记点和所属方）
            addQueue(queueData.title, queueData.spawnPoint || 0, queueData.owner || "A", queueData.actionMode || "自动寻敌", queueData.waypoint || 0, queueData.spawnMethod || "直接刷出");
            const newQueue = document.querySelector('.queue-container:last-child');

            // 设置折叠状态
            if (queueData.collapsed) {
                newQueue.classList.add('collapsed');
                const contentElement = newQueue.querySelector('.queue-content');
                const collapseBtn = newQueue.querySelector('.collapse-btn');
                if (contentElement) contentElement.style.display = 'none';
                if (collapseBtn) collapseBtn.textContent = '▶';
            }

            // 恢复单位数据
            const unitList = newQueue.querySelector('tbody');
            const dropHint = newQueue.querySelector('.drop-hint');
            if (unitList) {
                queueData.units.forEach(unit => {
                    const unitId = `unit-${unitCounter++}`;
                    const row = document.createElement('tr');
                    row.className = 'unit-row';
                    row.id = unitId;
                    row.draggable = true;
                    row.innerHTML = `
                            <td class="editable-cell editable-field" onclick="editCell(this)">${unit.spawnTime}</td>
                            <td class="editable-cell readonly-field">${unit.name.toUpperCase()}</td>
                            <td class="editable-cell readonly-field">${unit.displayName}</td>
                            <td class="editable-cell editable-field" onclick="editCell(this)">${unit.count}</td>
                            <td class="editable-cell editable-field" onclick="editCell(this)">${unit.level || '1'}</td>
                            <td>
                                <button class="btn delete" onclick="deleteUnit('${unitId}')">删除</button>
                            </td>
                        `;
                    unitList.appendChild(row);
                    bindUnitDragEvents(row, queueData.id);
                });

                // 如果列表不为空，隐藏drop-hint区域
                if (queueData.units.length > 0 && dropHint) {
                    dropHint.style.display = 'none';
                }
            }
        });

        // 恢复自定义单位
        const customUnitsContainer = document.getElementById('custom-units');
        customUnitsContainer.innerHTML = '';

        if (Array.isArray(data.customUnits)) {
            data.customUnits.forEach(unit => {
                const unitElement = document.createElement('div');
                unitElement.className = 'unit-item custom-unit';  // 添加custom-unit类以确保样式一致
                unitElement.draggable = true;
                unitElement.dataset.unit = JSON.stringify(unit);
                unitElement.innerHTML = `
                    <span class="unit-display">${unit.displayName}</span>
                    <span class="unit-name">${unit.name.toUpperCase()}</span>
                    <button class="delete-custom-unit" onclick="deleteCustomUnit(this.parentElement)">×</button>
                `;
                customUnitsContainer.appendChild(unitElement);

                // 重新绑定拖拽事件
                unitElement.addEventListener('dragstart', function (e) {
                    e.dataTransfer.setData('application/json', this.dataset.unit);
                });
            });
        }

        console.log('数据恢复完成');
    } catch (error) {
        console.error('数据恢复失败:', error);
        throw new Error('数据文件损坏或格式不正确: ' + error.message);
    }
}

async function loadData() {
    try {
        if ('showOpenFilePicker' in window) {
            const [fileHandle] = await window.showOpenFilePicker({
                types: [{
                    description: '刷兵工具数据文件',
                    accept: { 'application/json': ['.json'] }
                }]
            });

            const file = await fileHandle.getFile();
            const contents = await file.text();
            const data = JSON.parse(contents);

            restoreData(data);
            showLoadIndicator();
            window.savedFileHandle = fileHandle; // 记住新加载文件的位置
        } else {
            // 传统文件选择方式
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.json';
            input.onchange = async (e) => {
                const file = e.target.files[0];
                if (file) {
                    const contents = await file.text();
                    const data = JSON.parse(contents);

                    if (confirm('加载新数据将会清空当前的所有队列，是否继续？')) {
                        restoreData(data);
                        showLoadIndicator();
                    }
                }
            };
            input.click();
        }
    } catch (error) {
        console.error('加载失败:', error);
        if (error.name !== 'AbortError') {
            alert('加载失败: ' + error.message);
        }
    }
}

function showLoadIndicator() {
    showStatusMessage('数据加载成功！', 'success');
}

// 编辑队列标题
function editQueueTitle(queueId) {
    console.log('Editing queue title:', queueId);
    const titleSpan = document.querySelector(`#${queueId} .queue-title`);
    console.log('titleSpan:', titleSpan);
    if (!titleSpan) {
        console.error(`找不到队列 ${queueId} 的标题元素`);
        return;
    }

    const currentValue = titleSpan.textContent;

    // 防止重复编辑
    if (titleSpan.querySelector('input')) return;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'queue-edit-input';
    input.value = currentValue;
    input.style.width = '100px';

    // 保存原始值
    input.setAttribute('data-original-value', currentValue);

    // 替换文字为输入框
    titleSpan.innerHTML = '';
    titleSpan.appendChild(input);
    input.focus();
    input.select();

    // 事件处理
    input.addEventListener('blur', function () {
        finishEditQueueTitle(queueId, input.value);
    });

    input.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            finishEditQueueTitle(queueId, input.value);
        } else if (e.key === 'Escape') {
            cancelEditQueueTitle(queueId, currentValue);
        }
    });
}

// 完成编辑队列标题
function finishEditQueueTitle(queueId, newValue) {
    const titleSpan = document.querySelector(`#${queueId} .queue-title`);
    if (!titleSpan) {
        console.error(`无法找到队列标题元素: ${queueId}`);
        return;
    }

    // 检查新值是否有效，无效则使用默认值
    const finalValue = (newValue && newValue.trim() !== '') ? newValue.trim() : `队列 ${queueCounter}`;

    // 使用textContent而不是innerHTML以防止XSS攻击
    titleSpan.textContent = finalValue;
    titleSpan.setAttribute('data-original-value', finalValue);
}

// 取消编辑队列标题
function cancelEditQueueTitle(queueId, originalValue) {
    const titleSpan = document.querySelector(`#${queueId} .queue-title`);
    if (titleSpan) {
        titleSpan.innerHTML = originalValue;
    }
}

// 编辑队列路径点
function editQueueSpawnPoint(queueId) {
    const spawnPointSpan = document.querySelector(`#${queueId} .queue-spawn-point`);
    if (!spawnPointSpan) {
        console.error(`找不到队列 ${queueId} 的刷兵点元素`);
        return;
    }

    // 提取当前值（去掉"刷兵点: "前缀）
    const currentValue = spawnPointSpan.textContent.replace('刷兵点: ', '');

    // 防止重复编辑
    if (spawnPointSpan.querySelector('input')) return;

    const input = document.createElement('input');
    input.type = 'number';
    input.className = 'queue-edit-input';
    input.value = currentValue;
    input.min = '1';
    input.style.width = '60px';

    // 替换文字为输入框
    spawnPointSpan.innerHTML = '';
    spawnPointSpan.appendChild(input);
    input.focus();
    input.select();

    // 事件处理
    input.addEventListener('blur', function () {
        finishEditQueueSpawnPoint(queueId, input.value);
    });

    input.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            finishEditQueueSpawnPoint(queueId, input.value);
        } else if (e.key === 'Escape') {
            finishEditQueueSpawnPoint(queueId, currentValue);
        }
    });
}

// 完成编辑队列刷兵点
function finishEditQueueSpawnPoint(queueId, newValue) {
    // 输入参数验证
    if (!queueId || typeof queueId !== 'string' || queueId.trim() === '') {
        console.error('无效的队列ID');
        return;
    }

    if (newValue === null || newValue === undefined) {
        console.error('刷兵点值不能为空');
        return;
    }

    const spawnPointSpan = document.querySelector(`#${queueId} .queue-spawn-point`);
    if (!spawnPointSpan) {
        console.error(`找不到队列 ${queueId} 的刷兵点元素`);
        return;
    }

    // 确保输入值是字符串或数字类型
    const valueStr = String(newValue).trim();
    if (valueStr === '') {
        // 如果输入为空，则恢复为默认值1
        spawnPointSpan.textContent = `刷兵点: 0`;
        return;
    }

    // 尝试解析数值
    const numericValue = parseInt(valueStr, 10);
    if (!isNaN(numericValue) && numericValue >= 0 && isFinite(numericValue)) {
        spawnPointSpan.textContent = `刷兵点: ${numericValue}`;
    } else {
        // 如果输入无效，恢复为0
        spawnPointSpan.textContent = `刷兵点: 0`;
    }
}

// 编辑队列刷兵间隔时间




// 编辑队列行动方式
function editQueueActionMode(queueId) {
    const actionModeSpan = document.querySelector(`#${queueId} .queue-action-mode`);
    if (!actionModeSpan) {
        console.error(`找不到队列 ${queueId} 的行动方式元素`);
        return;
    }

    // 提取当前值（去掉"行动方式: "前缀）
    const currentValue = actionModeSpan.textContent.replace('行动方式: ', '');

    // 防止重复编辑
    if (actionModeSpan.querySelector('select')) return;

    const select = document.createElement('select');
    select.className = 'queue-edit-select';

    // 行动方式选项
    const options = ['自动寻敌', '进攻标记点', '巡逻至标记点'];

    // 添加选项
    options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option;
        optionElement.textContent = option;
        if (option === currentValue) {
            optionElement.selected = true;
        }
        select.appendChild(optionElement);
    });

    // 替换文字为选择框
    actionModeSpan.innerHTML = '';
    actionModeSpan.appendChild(select);
    select.focus();

    // 事件处理
    select.addEventListener('change', function () {
        finishEditQueueActionMode(queueId, select.value);
    });

    select.addEventListener('blur', function () {
        finishEditQueueActionMode(queueId, select.value);
    });

    // 添加ESC键支持
    select.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            // 恢复原始值
            finishEditQueueActionMode(queueId, currentValue);
        }
    });
}

// 完成编辑队列行动方式
function finishEditQueueActionMode(queueId, newValue) {
    // 输入参数验证
    if (!queueId || typeof queueId !== 'string' || queueId.trim() === '') {
        console.error('无效的队列ID');
        return;
    }

    const actionModeSpan = document.querySelector(`#${queueId} .queue-action-mode`);
    if (!actionModeSpan) {
        console.error(`找不到队列 ${queueId} 的行动方式元素`);
        return;
    }

    actionModeSpan.textContent = `行动方式: ${newValue}`;
}

// 编辑队列刷兵方式
function editQueueSpawnMethod(queueId) {
    const spawnMethodSpan = document.querySelector(`#${queueId} .queue-spawn-method`);
    if (!spawnMethodSpan) {
        console.error(`找不到队列 ${queueId} 的刷兵方式元素`);
        return;
    }

    // 提取当前值（去掉"刷兵方式: "前缀）
    const currentValue = spawnMethodSpan.textContent.replace('刷兵方式: ', '');

    // 防止重复编辑
    if (spawnMethodSpan.querySelector('select')) return;

    const select = document.createElement('select');
    select.className = 'queue-edit-select';

    // 刷兵方式选项
    const options = ['直接刷出', '空投', '超时空传送'];

    // 添加选项
    options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option;
        optionElement.textContent = option;
        if (option === currentValue) {
            optionElement.selected = true;
        }
        select.appendChild(optionElement);
    });

    // 替换文字为选择框
    spawnMethodSpan.innerHTML = '';
    spawnMethodSpan.appendChild(select);
    select.focus();

    // 事件处理
    select.addEventListener('change', function () {
        finishEditQueueSpawnMethod(queueId, select.value);
    });

    select.addEventListener('blur', function () {
        finishEditQueueSpawnMethod(queueId, select.value);
    });

    // 添加ESC键支持
    select.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            // 恢复原始值
            finishEditQueueSpawnMethod(queueId, currentValue);
        }
    });
}

// 完成编辑队列刷兵方式
function finishEditQueueSpawnMethod(queueId, newValue) {
    // 输入参数验证
    if (!queueId || typeof queueId !== 'string' || queueId.trim() === '') {
        console.error('无效的队列ID');
        return;
    }

    const spawnMethodSpan = document.querySelector(`#${queueId} .queue-spawn-method`);
    if (!spawnMethodSpan) {
        console.error(`找不到队列 ${queueId} 的刷兵方式元素`);
        return;
    }

    spawnMethodSpan.textContent = `刷兵方式: ${newValue}`;
}

// 编辑队列标记点
function editQueueWaypoint(queueId) {
    const waypointSpan = document.querySelector(`#${queueId} .queue-waypoint`);
    if (!waypointSpan) {
        console.error(`找不到队列 ${queueId} 的标记点元素`);
        return;
    }

    // 提取当前值（去掉"标记点: "前缀）
    const currentValue = waypointSpan.textContent.replace('标记点: ', '');

    // 防止重复编辑
    if (waypointSpan.querySelector('input')) return;

    const input = document.createElement('input');
    input.type = 'number';
    input.className = 'queue-edit-input';
    input.value = currentValue;
    input.min = '0';
    input.style.width = '60px';

    // 替换文字为输入框
    waypointSpan.innerHTML = '';
    waypointSpan.appendChild(input);
    input.focus();
    input.select();

    // 事件处理
    input.addEventListener('blur', function () {
        finishEditQueueWaypoint(queueId, input.value);
    });

    input.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            finishEditQueueWaypoint(queueId, input.value);
        } else if (e.key === 'Escape') {
            finishEditQueueWaypoint(queueId, currentValue);
        }
    });
}

// 完成编辑队列标记点
function finishEditQueueWaypoint(queueId, newValue) {
    // 输入参数验证
    if (!queueId || typeof queueId !== 'string' || queueId.trim() === '') {
        console.error('无效的队列ID');
        return;
    }

    if (newValue === null || newValue === undefined) {
        console.error('标记点值不能为空');
        return;
    }

    const waypointSpan = document.querySelector(`#${queueId} .queue-waypoint`);
    if (!waypointSpan) {
        console.error(`找不到队列 ${queueId} 的标记点元素`);
        return;
    }

    // 确保输入值是字符串或数字类型
    const valueStr = String(newValue).trim();
    if (valueStr === '') {
        // 如果输入为空，则恢复为默认值0
        waypointSpan.textContent = `标记点: 0`;
        return;
    }

    // 尝试解析数值
    const numericValue = parseInt(valueStr);
    if (!isNaN(numericValue) && numericValue >= 0 && isFinite(numericValue)) {
        waypointSpan.textContent = `标记点: ${numericValue}`;
    } else {
        // 如果输入无效，恢复为0
        waypointSpan.textContent = `标记点: 0`;
    }
}

// 编辑队列所属方
function editQueueOwner(queueId) {
    const ownerSpan = document.querySelector(`#${queueId} .queue-owner`);
    if (!ownerSpan) {
        console.error(`找不到队列 ${queueId} 的所属方元素`);
        return;
    }

    // 提取当前值（去掉"所属方: "前缀）
    const currentValue = ownerSpan.textContent.replace('所属方: ', '');

    // 防止重复编辑
    if (ownerSpan.querySelector('select')) return;

    const select = document.createElement('select');
    select.className = 'queue-edit-select';

    var options = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    // 添加1-8的选项
    for (let i = 1; i <= 8; i++) {
        const optionElement = document.createElement('option');
        optionElement.value = options[i - 1];
        optionElement.textContent = options[i - 1];
        if (options[i - 1] === currentValue) {
            optionElement.selected = true;
        }
        select.appendChild(optionElement);
    }

    // 替换文字为选择框
    ownerSpan.innerHTML = '';
    ownerSpan.appendChild(select);
    select.focus();

    // 事件处理
    select.addEventListener('change', function () {
        finishEditQueueOwner(queueId, select.value);
    });

    select.addEventListener('blur', function () {
        finishEditQueueOwner(queueId, select.value);
    });

    // 添加ESC键支持
    select.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            // 恢复原始值
            finishEditQueueOwner(queueId, currentValue);
        }
    });
}

// 完成编辑队列所属方
function finishEditQueueOwner(queueId, newValue) {
    // 输入参数验证
    if (!queueId || typeof queueId !== 'string' || queueId.trim() === '') {
        console.error('无效的队列ID');
        return;
    }

    const ownerSpan = document.querySelector(`#${queueId} .queue-owner`);
    if (!ownerSpan) {
        console.error(`找不到队列 ${queueId} 的所属方元素`);
        return;
    }

    ownerSpan.textContent = `所属方: ${newValue}`;
}

// 批量设置相关函数
let currentQueueId = null;
let currentModalType = null; // 'spawnTime', 'count', 'level'

function showBatchSetSpawnTimeModal(queueId) {
    currentQueueId = queueId;
    currentModalType = 'spawnTime';
    const modal = document.getElementById('batchSetSpawnTimeModal');
    if (modal) {
        modal.style.display = 'block';
    } else {
        console.error('找不到批量设置出生时间模态框');
    }
}

function showBatchSetCountModal(queueId) {
    currentQueueId = queueId;
    currentModalType = 'count';
    const modal = document.getElementById('batchSetCountModal');
    if (modal) {
        modal.style.display = 'block';
    } else {
        console.error('找不到批量设置生成个数模态框');
    }
}

function showBatchSetLevelModal(queueId) {
    currentQueueId = queueId;
    currentModalType = 'level';
    const modal = document.getElementById('batchSetLevelModal');
    if (modal) {
        modal.style.display = 'block';
    } else {
        console.error('找不到批量设置等级模态框');
    }
}

function closeBatchSetSpawnTimeModal() {
    // 关闭所有可能的模态框
    const modals = ['batchSetSpawnTimeModal', 'batchSetCountModal', 'batchSetLevelModal'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    });
    currentQueueId = null;
    currentModalType = null;
}

function applyBatchSetSpawnTime() {
    const startTime = parseInt(document.getElementById('startTime').value) || 0;
    const intervalTime = parseInt(document.getElementById('intervalTime').value) || 10;
    const applyToAll = document.getElementById('applyToAllQueues').checked;
    
    if (applyToAll) {
        autoSetSpawnTimeForAllQueues(startTime, intervalTime);
    } else if (currentQueueId) {
        autoSetSpawnTimeForQueue(currentQueueId, startTime, intervalTime);
    }
    
    closeBatchSetSpawnTimeModal();
    showMessage('出生时间设置完成！');
}

function applyBatchSetValue() {
    if (!currentModalType || !currentQueueId) return;
    
    let value, applyToAll;
    
    switch(currentModalType) {
        case 'count':
            value = parseInt(document.getElementById('setCountValue').value) || 1;
            applyToAll = document.getElementById('applyToAllCount').checked;
            if (applyToAll) {
                autoSetCountForAllQueues(value);
            } else {
                autoSetCountForQueue(currentQueueId, value);
            }
            showMessage('生成个数设置完成！');
            break;
            
        case 'level':
            value = parseInt(document.getElementById('setLevelValue').value) || 1;
            applyToAll = document.getElementById('applyToAllLevel').checked;
            if (applyToAll) {
                autoSetLevelForAllQueues(value);
            } else {
                autoSetLevelForQueue(currentQueueId, value);
            }
            showMessage('等级设置完成！');
            break;
    }
    
    closeBatchSetSpawnTimeModal();
}

function autoSetSpawnTimeForQueue(queueId, startTime, interval) {
    const unitRows = document.querySelectorAll(`#${queueId} .unit-row`);
    let currentTime = startTime;

    unitRows.forEach(row => {
        const timeCell = row.querySelector('td:first-child');
        if (timeCell) {
            timeCell.textContent = currentTime;
            currentTime += interval;
        }
    });
}

function autoSetSpawnTimeForAllQueues(startTime, interval) {
    const queueContainers = document.querySelectorAll('.queue-container');
    queueContainers.forEach(queueContainer => {
        let currentTime = startTime;
        const queueId = queueContainer.id;
        const unitRows = queueContainer.querySelectorAll('.unit-row');
        
        unitRows.forEach(row => {
            const timeCell = row.querySelector('td:first-child');
            if (timeCell) {
                timeCell.textContent = currentTime;
                currentTime += interval;
            }
        });
    });
}

// 批量设置生成个数
function autoSetCountForQueue(queueId, count) {
    const unitRows = document.querySelectorAll(`#${queueId} .unit-row`);
    unitRows.forEach(row => {
        const countCell = row.querySelector('td:nth-child(4)'); // 第4列是生成个数
        if (countCell) {
            countCell.textContent = count;
        }
    });
}

function autoSetCountForAllQueues(count) {
    const queueContainers = document.querySelectorAll('.queue-container');
    queueContainers.forEach(queueContainer => {
        const unitRows = queueContainer.querySelectorAll('.unit-row');
        unitRows.forEach(row => {
            const countCell = row.querySelector('td:nth-child(4)'); // 第4列是生成个数
            if (countCell) {
                countCell.textContent = count;
            }
        });
    });
}

// 批量设置等级
function autoSetLevelForQueue(queueId, level) {
    const unitRows = document.querySelectorAll(`#${queueId} .unit-row`);
    unitRows.forEach(row => {
        const levelCell = row.querySelector('td:nth-child(5)'); // 第5列是等级
        if (levelCell) {
            levelCell.textContent = level;
        }
    });
}

function autoSetLevelForAllQueues(level) {
    const queueContainers = document.querySelectorAll('.queue-container');
    queueContainers.forEach(queueContainer => {
        const unitRows = queueContainer.querySelectorAll('.unit-row');
        unitRows.forEach(row => {
            const levelCell = row.querySelector('td:nth-child(5)'); // 第5列是等级
            if (levelCell) {
                levelCell.textContent = level;
            }
        });
    });
}

// ESC键关闭模态框
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closeBatchSetSpawnTimeModal();
    }
});

// 下拉菜单功能
function initDropdowns() {
    // 点击外部关闭下拉菜单
    document.addEventListener('click', function(event) {
        const dropdowns = document.querySelectorAll('.dropdown');
        dropdowns.forEach(dropdown => {
            if (!dropdown.contains(event.target)) {
                const content = dropdown.querySelector('.dropdown-content');
                if (content) {
                    content.style.display = 'none';
                }
            }
        });
    });

    // 点击下拉按钮切换显示
    document.addEventListener('click', function(event) {
        if (event.target.classList.contains('dropdown-btn')) {
            const dropdown = event.target.closest('.dropdown');
            const content = dropdown.querySelector('.dropdown-content');
            if (content) {
                content.style.display = content.style.display === 'block' ? 'none' : 'block';
            }
        }
    });
}

(function() {
    // 初始化下拉菜单
    initDropdowns();
})();
