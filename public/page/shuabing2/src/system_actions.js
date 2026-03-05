// 系统行为定义文件
// 每个行为配置包含 id、name、params 数组
// params 中定义了 key、label、type (text/number/select) 以及可选的 options

// 使用 window 变量暴露给其他脚本
window.systemActions = [
    {
        id: '0',
        name: '攻击某类目标',
        description: '攻击某类目标。',
        params: [
            {
                key: 'point', label: '目标', type: 'select',
                options: [
                    '0 - 无差别',
                    '1 - 任意目标',
                    '2 - 建筑',
                    '3 - 矿车',
                    '4 - 步兵',
                    '5 - 载具',
                    '6 - 工厂',
                    '7 - 防御建筑',
                    '8 - 所属方威胁',
                    '9 - 发电厂',
                    '10 - 可驻扎建筑',
                    '11 - 科技建筑'
                ]
            }
        ]
    },
    {
        id: '1',
        name: '攻击路径点',
        description: '攻击指定路径点（上的物体）。',
        params: [
            { key: 'point', label: '路径点', type: 'number' }
        ]
    },
    {
        id: '3',
        name: '移动到路径点',
        description: '移动到指定路径点。',
        params: [
            { key: 'point', label: '路径点', type: 'number' }
        ]
    },
    {
        id: '4',
        name: '移动到坐标',
        description: '移动到坐标点 (int x+y*128)。',
        params: [
            { key: 'point', label: '坐标', type: 'number' }
        ]
    },
    {
        id: '5',
        name: '警戒(事件计数)',
        description: '区域警戒 X 秒。（填5与计时器流逝5秒时间相同）',
        params: [
            { key: 'point', label: '整数', type: 'number' }
        ]
    },
    {
        id: '6',
        name: '脚本转到行号 X',
        description: '跳转到脚本的第 X 行，用来循环。',
        params: [
            { key: 'row', label: '跳转至', type: 'number' }
        ]
    },
    {
        id: '7',
        name: '玩家胜利',
        description: '使玩家胜利。',
        params: []
    },
    {
        id: '8',
        name: '卸载',
        description: '所有有载员的运载单位卸客。命令参数可以分别指定两个部分是否依然是小队成员或者要离开小队。',
        params: [
            {
                key: 'option', label: '分离小队', type: 'select',
                options: [
                    '0 - 保留运载单位, 保留乘客',
                    '1 - 保留运载单位, 去除乘客',
                    '2 - 去除运载单位, 保留乘客',
                    '3 - 去除运载单位, 去除乘客',
                ]
            }
        ]
    },
    {
        id: '9',
        name: '部署',
        description: '所有可部署单位进行部署。',
        params: []
    },
    {
        id: '10',
        name: '跟随友军单位',
        description: '令小队跟随最近的友军单位。',
        params: []
    },
    {
        id: '11',
        name: '进入...状态',
        description: '小队所有成员执行指定任务。',
        params: [
            {
                key: 'option', label: '进入状态', type: 'select',
                options: [
                    '0 - 休眠',
                    '1 - 攻击最近的敌人',
                    '2 - 移动',
                    '3 - 排队等待移动',
                    '4 - 逃跑',
                    '5 - 警戒(会追击敌人)',
                    '6 - 防卫(不会移动)',
                    '7 - 进入某物',
                    '8 - 占领某物',
                    '9 - 进入...并被吃掉...(???)',
                    '10 - 采矿',
                    '11 - 区域警戒(防卫一定范围的区域)',
                    '12 - 返回(矿场)',
                    '13 - 停止动作',
                    '14 - 潜伏(等待知道被敌军发现)',
                    '15 - 游猎(搜寻地图内一切敌军)',
                    '16 - 卸载',
                    '17 - 破坏(进入并摧毁)',
                    '18 - 建造建筑',
                    '19 - 无法建造建筑',
                    '20 - 维修',
                    '21 - 救援',
                    '22 - 导弹',
                    '23 - 无害的(不会还击,不被视为威胁)',
                    '24 - 闸门打开',
                    '25 - 巡逻',
                    '26 - 运输机靠近降落点',
                    '27 - 运输机离开降落点',
                    '28 - 等待',
                    '29 - 再次攻击',
                    '30 - 侦察机靠近',
                    '31 - 侦察机远离',
                ]
            }
        ]
    },
    {
        id: '12',
        name: '设置全局变量',
        description: '设置一个全局变量。',
        params: [
            {
                key: 'option', label: '全局变量', type: 'select',
                options: [
                    '0 - <Alternate Start Location>',
                    '1 - <Alternate Next Scenario>',
                    '2 - <reserved2>',
                    '3 - Smithsonian Destroyed',
                    '4 - Lincoln Destroyed',
                    '5 - Jefferson Destroyed',
                    '6 - Washington Destroyed',
                    '7 - SmithCastle Destroyed',
                    '8 - Completed 3B',
                    '9 - Prisoners Freed',
                    '10 - Train Stolen',
                    '11 - Completed 9B',
                    '12 - Machineshop',
                    '13 - Hospital',
                ]
            }
        ]
    },
    {
        id: '13',
        name: '进入空闲动画',
        description: '让小队中的步兵单位闲置(播放闲置动画)',
        params: []
    },
    {
        id: '14',
        name: '装载入运输载具',
        description: '让所有单位进入运输载具(如果可能的话)',
        params: []
    },
    {
        id: '16',
        name: '巡逻至路径点',
        description: '小队成员移动攻击到指定路径点。',
        params: [
            { key: 'point', label: '路径点', type: 'number' }
        ]
    },
    {
        id: '17',
        name: '更改应用脚本',
        description: '让小队使用新的脚本(参数为动作脚本ID)',
        params: [
            { key: 'script', label: '脚本', type: 'string' }
        ]
    },
    {
        id: '18',
        name: '更改小队',
        description: '让小队更改小队类型(参数为作战小队ID)',
        params: [
            { key: 'team', label: '小队', type: 'string' }
        ]
    },
    {
        id: '19',
        name: '惊慌',
        description: '让小队所有单位惊慌。',
        params: []
    }
];
