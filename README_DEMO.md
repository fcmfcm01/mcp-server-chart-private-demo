# MCP Server Chart 本地测试演示

本演示展示了如何在本地环境中使用MCP Server Chart生成各种类型的图表。

## 调用链说明

```
MCP Server → VIS_REQUEST_SERVER → 提取图片URL → 下载到本地
```

## 环境要求

- Node.js (推荐 v16+)
- npm 或 yarn

## 快速开始

### 1. 安装依赖

```bash
# 安装测试脚本依赖
npm install

# 安装VIS_REQUEST_SERVER依赖
cd gpt_vis_ssr
npm install
cd ..
```

### 2. 启动服务

```bash
# 方式1: 使用批处理脚本（Windows）
run_demo.bat

# 方式2: 手动启动
# 启动VIS_REQUEST_SERVER
cd gpt_vis_ssr
npm start

# 在新终端运行测试
node test_charts.js
```

## 支持的图表类型

当前演示支持以下21种图表类型（基于知识库规范）：

### 统计图表
1. **折线图** (line) - 展示趋势变化
2. **柱状图** (column) - 对比分类数据
3. **条形图** (bar) - 水平对比数据
4. **饼图** (pie) - 显示占比关系
5. **散点图** (scatter) - 展示变量关系
6. **面积图** (area) - 展示趋势和总量
7. **雷达图** (radar) - 多维度数据对比
8. **双轴图** (dual-axes) - 组合图表
9. **漏斗图** (funnel) - 流程转化分析
10. **水波图** (liquid) - 进度/占比展示
11. **词云图** (word-cloud) - 文本关键词
12. **直方图** (histogram) - 数据分布展示
13. **箱线图** (boxplot) - 统计分布图表
14. **小提琴图** (violin) - 密度分布图表
15. **桑基图** (sankey) - 流向关系图表
16. **矩阵树图** (treemap) - 层级数据展示
17. **韦恩图** (venn) - 集合关系图表

### 关系图表
18. **思维导图** (mind-map) - 层级信息组织
19. **流程图** (flow-diagram) - 流程步骤展示
20. **网络图** (network-graph) - 实体关系展示
21. **组织架构图** (organization-chart) - 层级结构展示

## 文件结构

```
├── run_demo.bat          # 主启动脚本
├── start_local_server.bat # 启动VIS_REQUEST_SERVER
├── generate_charts.bat   # 运行测试脚本
├── test_charts.js        # JavaScript测试脚本
├── package.json          # 依赖配置
├── generated_charts/     # 生成的图表目录
│   └── images/          # 下载的图片
└── gpt_vis_ssr/         # VIS_REQUEST_SERVER服务
    ├── index.js
    ├── package.json
    └── public/images/   # 服务端图片存储
```

## 测试流程

1. **启动VIS_REQUEST_SERVER**: 在`gpt_vis_ssr`目录下运行`npm start`
2. **运行测试脚本**: 执行`node test_charts.js`
3. **查看结果**: 生成的图片保存在`generated_charts/images/`目录

## 测试结果

✅ **所有21种图表类型均成功生成！**

- **成功率**: 100% (21/21)
- **生成时间**: 约30秒
- **图片格式**: PNG
- **存储位置**: `generated_charts/images/`

## 自定义测试

修改`test_charts.js`中的`chartConfigs`数组来添加或修改图表配置：

```javascript
const chartConfigs = [
    {
        name: '自定义图表',
        type: 'line',
        data: {
            type: 'line',
            data: [
                { time: '2024-01', value: 100 },
                // 更多数据点...
            ],
            title: '自定义标题'
        }
    }
    // 更多图表配置...
];
```

## 故障排除

### 服务连接失败
- 确保VIS_REQUEST_SERVER已启动（端口3000）
- 检查防火墙设置
- 确认没有其他程序占用3000端口

### 图表生成失败
- 检查数据格式是否符合要求
- 查看控制台错误信息
- 确认图表类型支持

### 图片下载失败
- 检查网络连接
- 确认图片URL有效
- 检查磁盘空间

## 技术说明

- **VIS_REQUEST_SERVER**: 基于Express的图表渲染服务
- **图表生成**: 使用@antv/gpt-vis-ssr进行服务端渲染
- **图片下载**: 使用axios进行HTTP请求
- **文件管理**: 使用Node.js fs模块

## 扩展功能

可以根据需要扩展以下功能：

1. 添加更多图表类型
2. 实现批量数据处理
3. 添加图表样式自定义
4. 实现图表模板功能
5. 添加性能监控
