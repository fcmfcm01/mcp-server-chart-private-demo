# 图表数据规范说明

本文档说明了演示脚本中使用的图表数据格式，完全基于知识库规范。

## 数据格式规范

### 1. 折线图 (line)
```javascript
{
    type: 'line',
    data: [
        { time: '2015年', value: 1700, group: '出生人口' },
        { time: '2015年', value: 965, group: '死亡人口' }
    ],
    title: '出生人口与死亡人口变化',
    axisXTitle: '年份',
    axisYTitle: '人口（万人）'
}
```

### 2. 柱状图 (column)
```javascript
{
    type: 'column',
    data: [
        { category: '2015年', value: 80 },
        { category: '2016年', value: 140 }
    ],
    title: '海底捞公司外卖收入',
    axisXTitle: '年份',
    axisYTitle: '金额（百万元）'
}
```

### 3. 条形图 (bar)
```javascript
{
    type: 'bar',
    data: [
        { category: '第一产业', value: 7200.0 },
        { category: '第二产业', value: 36600.0 }
    ],
    axisXTitle: 'name',
    axisYTitle: 'industrial'
}
```

### 4. 饼图 (pie)
```javascript
{
    type: 'pie',
    data: [
        { category: '火锅', value: 22 },
        { category: '自助餐', value: 12 }
    ],
    title: '餐饮业营收额占比'
}
```

### 5. 散点图 (scatter)
```javascript
{
    type: 'scatter',
    data: [
        { x: 10, y: 15 },
        { x: 20, y: 25 }
    ],
    title: '广告支出与销售额关系'
}
```

### 6. 面积图 (area)
```javascript
{
    type: 'area',
    data: [
        { time: '2024-01', value: 100 },
        { time: '2024-02', value: 120 }
    ],
    title: '用户增长趋势',
    axisXTitle: '月份',
    axisYTitle: '用户数（万）'
}
```

### 7. 雷达图 (radar)
```javascript
{
    type: 'radar',
    data: [
        { name: '性能', value: 80 },
        { name: '易用性', value: 90 }
    ],
    title: '产品评价雷达图'
}
```

### 8. 双轴图 (dual-axes)
```javascript
{
    type: 'dual-axes',
    categories: ['2018', '2019', '2020'],
    title: '销售额与利润率',
    axisXTitle: '年份',
    series: [
        {
            type: 'column',
            data: [91.9, 99.1, 101.6],
            axisYTitle: '销售额（亿元）'
        },
        {
            type: 'line',
            data: [0.055, 0.06, 0.062],
            axisYTitle: '利润率'
        }
    ]
}
```

### 9. 漏斗图 (funnel)
```javascript
{
    type: 'funnel',
    data: [
        { category: '访问', value: 1000 },
        { category: '咨询', value: 600 }
    ],
    title: '销售漏斗'
}
```

### 10. 水波图 (liquid)
```javascript
{
    type: 'liquid',
    percent: 0.75,
    title: '任务完成度'
}
```

### 11. 词云图 (word-cloud)
```javascript
{
    type: 'word-cloud',
    data: [
        { text: '环保', value: 10 },
        { text: '气候变化', value: 8 }
    ],
    title: '环保主题词云'
}
```

### 12. 直方图 (histogram)
```javascript
{
    type: 'histogram',
    data: [78, 88, 60, 100, 95],
    binNumber: 5,
    title: '成绩分布'
}
```

### 13. 箱线图 (boxplot)
```javascript
{
    type: 'boxplot',
    data: [
        { category: '班级A', value: 15 },
        { category: '班级A', value: 18 }
    ],
    title: '成绩分布'
}
```

### 14. 小提琴图 (violin)
```javascript
{
    type: 'violin',
    data: [
        { category: '班级A', value: 15 },
        { category: '班级A', value: 18 }
    ],
    title: '成绩分布'
}
```

### 15. 桑基图 (sankey)
```javascript
{
    type: 'sankey',
    data: [
        { source: '煤炭', target: '发电厂', value: 120 },
        { source: '天然气', target: '发电厂', value: 80 }
    ],
    nodeAlign: 'justify',
    title: '能源流动关系'
}
```

### 16. 矩阵树图 (treemap)
```javascript
{
    type: 'treemap',
    data: [
        {
            name: 'A',
            value: 100,
            children: [
                { name: 'A1', value: 40 },
                { name: 'A2', value: 30 }
            ]
        }
    ],
    title: '公司部门人员分布'
}
```

### 17. 韦恩图 (venn)
```javascript
{
    type: 'venn',
    data: [
        { label: 'A', value: 12, sets: ['A'] },
        { label: 'B', value: 12, sets: ['B'] },
        { label: 'AB', value: 2, sets: ['A', 'B'] }
    ],
    title: '集合关系图'
}
```

### 18. 思维导图 (mind-map)
```javascript
{
    type: 'mind-map',
    data: {
        name: '项目计划',
        children: [
            {
                name: '研究阶段',
                children: [{ name: '市场调研' }, { name: '技术可行性分析' }]
            }
        ]
    }
}
```

### 19. 流程图 (flow-diagram)
```javascript
{
    type: 'flow-diagram',
    data: {
        nodes: [
            { name: '客户下单' },
            { name: '系统生成订单' }
        ],
        edges: [
            { source: '客户下单', target: '系统生成订单' }
        ]
    }
}
```

### 20. 网络图 (network-graph)
```javascript
{
    type: 'network-graph',
    data: {
        nodes: [
            { name: '哈利·波特' },
            { name: '赫敏·格兰杰' }
        ],
        edges: [
            { source: '哈利·波特', target: '赫敏·格兰杰', name: '朋友' }
        ]
    }
}
```

### 21. 组织架构图 (organization-chart)
```javascript
{
    type: 'organization-chart',
    data: {
        name: 'Alice Johnson',
        description: 'Chief Technology Officer',
        children: [
            {
                name: 'Bob Smith',
                description: 'Senior Software Engineer',
                children: [
                    {
                        name: 'Charlie Brown',
                        description: 'Software Engineer'
                    }
                ]
            }
        ]
    }
}
```

## 数据来源

所有测试数据均来自知识库中的示例，确保：
- 数据格式完全符合规范
- 字段名称和类型正确
- 包含必要的标题和轴标签
- 数据结构完整且有效

## 重要修复说明

### 已修复的数据格式问题

1. **饼图 (pie)**：
   - ❌ 错误格式：`{ name: '火锅', value: 22 }`
   - ✅ 正确格式：`{ category: '火锅', value: 22 }`
   - 根据知识库规范，饼图数据字段应为 `category` 而非 `name`

2. **韦恩图 (venn)**：
   - ❌ 错误格式：`{ sets: ['A'], size: 12 }`
   - ✅ 正确格式：`{ label: 'A', value: 12, sets: ['A'] }`
   - 根据知识库规范，韦恩图需要 `label`、`value` 和 `sets` 三个字段

3. **双轴图 (dual-axes)**：
   - ❌ 问题：服务端验证要求 `data` 字段
   - ✅ 解决：修改服务端验证逻辑，将双轴图加入不需要 `data` 字段的列表
   - 双轴图直接使用 `categories` 和 `series` 字段

4. **水波图 (liquid)**：
   - ❌ 问题：服务端验证要求 `data` 字段
   - ✅ 解决：修改服务端验证逻辑，将水波图加入不需要 `data` 字段的列表
   - 水波图直接使用 `percent` 字段

5. **表格 (table)**：
   - ❌ 问题：VIS_REQUEST_SERVER不支持表格类型
   - ✅ 解决：从测试代码中删除表格类型配置

### 测试结果

修复后的数据格式已通过测试验证：
- ✅ 饼图：正常渲染，显示完整的饼图内容
- ✅ 韦恩图：正常渲染，显示完整的韦恩图内容
- ✅ 双轴图：正常渲染，显示完整的双轴图内容
- ✅ 水波图：正常渲染，显示完整的水波图内容
- 📊 总体成功率：21/21 (100%)

## 注意事项

1. **必填字段**: 每种图表类型都有必填的字段，如`type`、`data`等
2. **数据类型**: 确保数值字段为数字类型，文本字段为字符串类型
3. **数据完整性**: 确保数据数组不为空，且包含足够的数据点
4. **字段命名**: 严格按照知识库规范使用字段名称（⚠️ 关键！）
   - 饼图使用 `category` 而非 `name`
   - 韦恩图使用 `label`、`value`、`sets` 而非 `sets`、`size`
   - 双轴图和水波图不需要 `data` 字段
5. **嵌套结构**: 复杂图表（如双轴图、思维导图）需要正确的嵌套结构
6. **测试验证**: 建议在开发时先测试单个图表类型，确保数据格式正确
