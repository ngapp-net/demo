document.addEventListener('DOMContentLoaded', function() {
    // 子菜单切换
    const menuItems = document.querySelectorAll('.menu-item.has-submenu');
    
    menuItems.forEach(item => {
        const link = item.querySelector('a');
        
        link.addEventListener('click', function(e) {
            e.preventDefault();
            item.classList.toggle('open');
            const submenu = item.querySelector('.submenu');
            
            if (submenu.style.display === 'block') {
                submenu.style.display = 'none';
            } else {
                submenu.style.display = 'block';
            }
        });
    });

    // 菜单项激活状态
    const menuLinks = document.querySelectorAll('.sidebar-menu a');
    
    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // 检查是否是根菜单（有子菜单的菜单项）
            const parent = this.closest('.menu-item');
            const isRootMenu = parent.classList.contains('has-submenu');
            
            // 如果是根菜单，不设置激活状态
            if (isRootMenu) {
                return;
            }
            
            // 移除所有激活状态
            document.querySelectorAll('.menu-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // 只为子菜单项添加激活状态
            parent.classList.add('active');
        });
    });

    // 菜单切换按钮
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    
    menuToggle.addEventListener('click', function() {
        sidebar.classList.toggle('collapsed');
    });

    // 表单提交处理
    const forms = document.querySelectorAll('.data-form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // 模拟表单提交
            alert('表单提交成功！');
            this.reset();
        });
    });

    // 按钮点击事件
    const buttons = document.querySelectorAll('.btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            if (this.classList.contains('btn-delete')) {
                if (confirm('确定要删除吗？')) {
                    alert('删除成功！');
                }
            } else if (this.classList.contains('btn-edit')) {
                alert('编辑功能开发中...');
            } else if (this.classList.contains('btn-cancel')) {
                this.closest('form').reset();
            }
        });
    });

    // 分页按钮点击事件
    const pageButtons = document.querySelectorAll('.page-btn');
    
    pageButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (!this.textContent.includes('上一页') && !this.textContent.includes('下一页') && !this.textContent.includes('...')) {
                // 移除所有激活状态
                pageButtons.forEach(btn => btn.classList.remove('active'));
                // 添加当前激活状态
                this.classList.add('active');
                // 模拟分页加载
                alert('加载第 ' + this.textContent + ' 页数据');
            }
        });
    });

    // 筛选功能
    const searchInput = document.getElementById('search-input');
    const statusFilter = document.getElementById('status-filter');
    const startDate = document.getElementById('start-date');
    const endDate = document.getElementById('end-date');
    const applyFilterBtn = document.getElementById('apply-filter-btn');
    const resetBtn = document.getElementById('reset-btn');
    const tableRows = document.querySelectorAll('.data-table tbody tr');

    // 筛选按钮点击事件
    applyFilterBtn.addEventListener('click', function() {
        const searchTerm = searchInput.value.toLowerCase();
        const status = statusFilter.value;
        const start = startDate.value;
        const end = endDate.value;

        tableRows.forEach(row => {
            const username = row.cells[1].textContent.toLowerCase();
            const email = row.cells[2].textContent.toLowerCase();
            const regDate = row.cells[3].textContent;
            const rowStatus = row.cells[4].querySelector('.status').classList.contains('active') ? 'active' : 'inactive';

            // 搜索过滤
            const searchMatch = searchTerm === '' || username.includes(searchTerm) || email.includes(searchTerm);
            
            // 状态过滤
            const statusMatch = status === 'all' || rowStatus === status;
            
            // 日期过滤
            let dateMatch = true;
            if (start) {
                dateMatch = dateMatch && regDate >= start;
            }
            if (end) {
                dateMatch = dateMatch && regDate <= end;
            }

            // 显示或隐藏行
            if (searchMatch && statusMatch && dateMatch) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });

        // 关闭气泡窗口
        const filterPopover = document.getElementById('filter-popover');
        filterPopover.classList.remove('show');
    });

    // 重置按钮点击事件
    resetBtn.addEventListener('click', function() {
        // 清空筛选条件
        searchInput.value = '';
        statusFilter.value = 'all';
        startDate.value = '';
        endDate.value = '';

        // 显示所有行
        tableRows.forEach(row => {
            row.style.display = '';
        });

        // 关闭气泡窗口
        const filterPopover = document.getElementById('filter-popover');
        filterPopover.classList.remove('show');
    });

    // 搜索输入框实时筛选
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();

        tableRows.forEach(row => {
            const username = row.cells[1].textContent.toLowerCase();
            const email = row.cells[2].textContent.toLowerCase();

            if (searchTerm === '' || username.includes(searchTerm) || email.includes(searchTerm)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    });

    // 状态筛选实时更新
    statusFilter.addEventListener('change', function() {
        const status = this.value;

        tableRows.forEach(row => {
            const rowStatus = row.cells[4].querySelector('.status').classList.contains('active') ? 'active' : 'inactive';

            if (status === 'all' || rowStatus === status) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    });

    // 筛选气泡窗口功能
    const filterBtn = document.getElementById('filter-btn');
    const filterPopover = document.getElementById('filter-popover');
    const popoverClose = document.getElementById('popover-close');

    filterBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        filterPopover.classList.toggle('show');
    });

    popoverClose.addEventListener('click', function() {
        filterPopover.classList.remove('show');
    });

    // 点击气泡窗口外部关闭
    document.addEventListener('click', function(e) {
        if (!filterPopover.contains(e.target) && e.target !== filterBtn) {
            filterPopover.classList.remove('show');
        }
    });

    // 初始化页面
    function init() {
        // 展开第一个子菜单作为示例
        const firstSubmenu = document.querySelector('.menu-item.has-submenu');
        if (firstSubmenu) {
            firstSubmenu.classList.add('open');
            const submenu = firstSubmenu.querySelector('.submenu');
            if (submenu) {
                submenu.style.display = 'block';
            }
        }
    }

    // 文件上传功能
    const fileInput = document.getElementById('file-input');
    const fileList = document.getElementById('file-list');

    fileInput.addEventListener('change', function(e) {
        const files = e.target.files;
        if (files.length > 0) {
            fileList.innerHTML = '';
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const fileItem = document.createElement('div');
                fileItem.className = 'file-item';
                fileItem.innerHTML = `
                    <svg class="icon"><use href="#icon-file"></use></svg>
                    <span>${file.name}</span>
                    <span class="file-size">${(file.size / 1024).toFixed(2)} KB</span>
                    <button class="file-remove" data-index="${i}">
                        <svg class="icon"><use href="#icon-times"></use></svg>
                    </button>
                `;
                fileList.appendChild(fileItem);
            }
            
            // 添加删除文件的事件监听
            document.querySelectorAll('.file-remove').forEach(button => {
                button.addEventListener('click', function() {
                    this.closest('.file-item').remove();
                });
            });
        }
    });

    // 图片上传功能
    const imageInput = document.getElementById('image-input');
    const imagePreview = document.getElementById('image-preview');

    imageInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const previewItem = document.createElement('div');
                previewItem.className = 'preview-item';
                previewItem.innerHTML = `
                    <img src="${e.target.result}" alt="预览图片">
                    <button class="preview-remove">
                        <svg class="icon"><use href="#icon-times"></use></svg>
                    </button>
                `;
                imagePreview.appendChild(previewItem);
                
                // 添加删除图片的事件监听
                previewItem.querySelector('.preview-remove').addEventListener('click', function() {
                    previewItem.remove();
                });
            };
            reader.readAsDataURL(file);
        }
    });

    // 执行初始化
    init();
});