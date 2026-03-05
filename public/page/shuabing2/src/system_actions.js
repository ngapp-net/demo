// 系统行为定义文件
// 每个行为配置包含 id、name、params 数组
// params 中定义了 key、label、type (text/number/select) 以及可选的 options

// 使用 window 变量暴露给其他脚本
window.systemActions = [
    {
        id: 'sys_heal',
        name: '补血',
        params: [
            { key: 'amount', label: '数量', type: 'number' }
        ]
    },
    {
        id: 'sys_spawn',
        name: '生成单位',
        params: [
            { key: 'unit', label: '单位类型', type: 'select', options: ['步兵', '坦克', '飞机'] },
            { key: 'count', label: '数量', type: 'number' }
        ]
    },
    {
        id: 'sys_wait',
        name: '等待',
        params: [
            { key: 'duration', label: '时长(秒)', type: 'number' }
        ]
    }
];
