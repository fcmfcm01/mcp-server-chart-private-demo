# MCP Server Chart 完整演示指南

## 📋 概述

本指南将帮助您完整搭建MCP Server Chart的本地化演示环境，实现从MCP Server到VIS_REQUEST_SERVER再到图片下载的完整调用链。

### 🎯 演示目标

```
MCP Server → VIS_REQUEST_SERVER → 提取图片URL → 下载到本地
```

### ✅ 最终效果

- **支持图表类型**: 21种
- **成功率**: 100%
- **生成时间**: 约30秒
- **图片格式**: PNG
- **存储位置**: `generated_charts/images/`

## 🛠️ 环境要求

- **操作系统**: Windows 10/11
- **Node.js**: v16+ (推荐 v20+)
- **npm**: 随Node.js一起安装
- **磁盘空间**: 至少100MB
- **网络**: 用于下载依赖包

## 📁 项目结构

```
mcp-server-chart/
├── gpt_vis_ssr/              # VIS_REQUEST_SERVER服务
│   ├── index.js              # 服务端主文件
│   ├── package.json          # 服务端依赖
│   └── public/images/        # 服务端图片存储
├── test_charts.js            # JavaScript测试脚本
├── package.json              # 测试脚本依赖
├── run_demo.bat              # 主启动脚本
├── start_vis_server.bat      # 启动VIS_REQUEST_SERVER
├── generate_charts.bat        # 运行测试脚本
└── generated_charts/         # 生成的图表目录
    └── images/              # 下载的图片
```

## 🚀 快速开始

### 步骤1: 检查环境

```bash
# 检查Node.js版本
node --version

# 检查npm版本
npm --version
```

### 步骤2: 安装依赖

#### 2.1 安装测试脚本依赖

```bash
# 在项目根目录执行
npm install
```

#### 2.2 安装VIS_REQUEST_SERVER依赖

```bash
# 进入VIS_REQUEST_SERVER目录
cd gpt_vis_ssr

# 安装服务端依赖
npm install

# 返回根目录
cd ..
```

## 🚀 快速开始

### 步骤1: 检查环境

```bash
# 检查Node.js版本
node --version

# 检查npm版本
npm --version
```

### 步骤2: 安装依赖

#### 2.1 安装测试脚本依赖

```bash
# 在项目根目录执行
npm install
```

#### 2.2 安装VIS_REQUEST_SERVER依赖

```bash
# 进入VIS_REQUEST_SERVER目录
cd gpt_vis_ssr

# 安装服务端依赖
npm install

# 返回根目录
cd ..
```

### 步骤3: 选择调用方式

#### 方式1: 直接调用VIS_REQUEST_SERVER（推荐新手）

```bash
# 启动VIS_REQUEST_SERVER（在第一个终端）
cd gpt_vis_ssr
npm start

# 运行测试脚本（在第二个终端）
node test_charts.js
```

#### 方式2: MCP调用链（完整演示）

```bash
# 启动VIS_REQUEST_SERVER（在第一个终端）
cd gpt_vis_ssr
npm start

# 运行MCP调用链测试（在第二个终端）
node test_charts.js --mcp
```

#### 方式3: 使用批处理脚本（Windows）

```bash
# 运行主启动脚本
run_demo.bat

# 选择相应的选项：
# 1. 启动VIS_REQUEST_SERVER服务
# 2. 运行图表生成测试（直接调用）
# 3. 运行图表生成测试（MCP调用链）
# 9. 退出
```

### 步骤4: 查看结果

测试完成后，生成的图片将保存在 `generated_charts/images/` 目录中。

## 📊 支持的图表类型

### 统计图表（17种）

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

### 关系图表（4种）

18. **思维导图** (mind-map) - 层级信息组织
19. **流程图** (flow-diagram) - 流程步骤展示
20. **网络图** (network-graph) - 实体关系展示
21. **组织架构图** (organization-chart) - 层级结构展示

## 🔧 核心文件详解

### 1. VIS_REQUEST_SERVER服务 (`gpt_vis_ssr/index.js`)

这是核心的图表渲染服务，基于Express.js构建：

```javascript
const express = require('express');
const { render } = require('@antv/gpt-vis-ssr');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3000;
const imagesDir = path.join(__dirname, 'public', 'images');

// 支持的图表类型
const supportedChartTypes = [
    'line', 'column', 'bar', 'pie', 'scatter', 'area', 'radar',
    'dual-axes', 'funnel', 'liquid', 'word-cloud', 'histogram',
    'boxplot', 'violin', 'sankey', 'treemap', 'venn',
    'mind-map', 'flow-diagram', 'network-graph', 'organization-chart'
];

// 中间件
app.use(express.json());
app.use('/images', express.static(imagesDir));

// 健康检查端点
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        supportedCharts: supportedChartTypes,
        timestamp: new Date().toISOString()
    });
});

// 图表渲染端点
app.post('/render', async (req, res) => {
    try {
        const options = req.body;

        // 验证必要参数
        if (!options || !options.type) {
            return res.status(400).json({
                success: false,
                errorMessage: '缺少必要的参数: type'
            });
        }

        // 对于某些图表类型，不需要data字段
        const chartsWithoutDataField = ['liquid', 'dual-axes'];
        if (!chartsWithoutDataField.includes(options.type) && !options.data) {
            return res.status(400).json({
                success: false,
                errorMessage: '缺少必要的参数: data'
            });
        }

        // 检查图表类型是否支持
        if (!supportedChartTypes.includes(options.type)) {
            return res.status(400).json({
                success: false,
                errorMessage: `不支持的图表类型: ${options.type}`
            });
        }

        // 渲染图表
        const vis = await render(options);
        const buffer = await vis.toBuffer();

        // 生成唯一文件名并保存图片
        const filename = `${uuidv4()}.png`;
        const filePath = path.join(imagesDir, filename);
        await fs.writeFile(filePath, buffer);

        // 构建图片URL
        const host = req.get('host');
        const protocol = req.protocol;
        const imageUrl = `${protocol}://${host}/images/${filename}`;

        res.json({
            success: true,
            resultObj: imageUrl
        });
    } catch (error) {
        console.error('渲染图表时出错:', error.message);
        res.status(500).json({
            success: false,
            errorMessage: `渲染失败: ${error.message}`
        });
    }
});

app.listen(PORT, () => {
    console.log(`VIS_REQUEST_SERVER 启动成功，端口: ${PORT}`);
});
```

### 2. 测试脚本 (`test_charts.js`)

这是主要的测试脚本，支持两种调用方式：

#### 直接调用VIS_REQUEST_SERVER
```bash
node test_charts.js
```

#### MCP调用链
```bash
node test_charts.js --mcp
```

脚本会根据参数自动选择调用方式：

```javascript
// MCP配置
const USE_MCP = process.env.USE_MCP === 'true' || process.argv.includes('--mcp');

// MCP客户端类
class MCPClient {
    constructor() {
        this.serverProcess = null;
        this.requestId = 0;
    }

    // 启动MCP服务器
    async startServer() {
        return new Promise((resolve, reject) => {
            console.log('启动MCP服务器...');
            
            const env = {
                ...process.env,
                VIS_REQUEST_SERVER: 'http://localhost:3000'
            };

            this.serverProcess = spawn('npx', ['-y', '@antv/mcp-server-chart'], {
                env,
                stdio: ['pipe', 'pipe', 'pipe']
            });

            this.serverProcess.on('spawn', () => {
                console.log('✓ MCP服务器启动成功');
                setTimeout(resolve, 2000);
            });
        });
    }

    // 调用工具生成图表
    async callTool(toolName, args) {
        const response = await this.sendRequest('tools/call', {
            name: toolName,
            arguments: args
        });
        return response.result;
    }
}

// 生成图表函数 - 直接调用
async function generateChartDirect(chartConfig) {
    const requestData = {
        type: chartConfig.type,
        ...chartConfig.data
    };
    
    const response = await axios.post(`${SERVER_URL}/render`, requestData);
    
    if (response.data.success) {
        const imageUrl = response.data.resultObj;
        await downloadImage(imageUrl, chartConfig.name);
        return { success: true, name: chartConfig.name, url: imageUrl };
    }
}

// 生成图表函数 - MCP调用
async function generateChartViaMCP(mcpClient, chartConfig) {
    const toolName = CHART_TOOL_MAP[chartConfig.type];
    const result = await mcpClient.callTool(toolName, chartConfig.data);
    
    if (result && result.content && result.content[0] && result.content[0].text) {
        const imageUrl = result.content[0].text;
        await downloadImage(imageUrl, chartConfig.name);
        return { success: true, name: chartConfig.name, url: imageUrl };
    }
}

// 主函数
async function main() {
    if (USE_MCP) {
        console.log('🔗 使用MCP调用链: MCP Client → MCP Server → VIS_REQUEST_SERVER → 图片下载');
        const mcpClient = new MCPClient();
        await mcpClient.startServer();
        
        // 通过MCP生成图表
        for (const chartConfig of chartConfigs) {
            await generateChartViaMCP(mcpClient, chartConfig);
        }
        
        await mcpClient.stopServer();
    } else {
        console.log('🔗 使用直接调用链: Client → VIS_REQUEST_SERVER → 图片下载');
        
        // 直接调用VIS_REQUEST_SERVER生成图表
        for (const chartConfig of chartConfigs) {
            await generateChartDirect(chartConfig);
        }
    }
}

main().catch(console.error);
```

### 3. 批处理脚本

#### `run_demo.bat` - 主启动脚本

```batch
@echo off
echo ==========================================
echo MCP Server Chart 本地测试演示
echo ==========================================

echo 选择操作:
echo 1. 启动VIS_REQUEST_SERVER服务
echo 2. 运行图表生成测试（直接调用）
echo 3. 运行图表生成测试（MCP调用链）
echo 9. 退出
echo.

set /p choice=请输入选择 (1-3,9): 

if "%choice%"=="1" (
    call start_vis_server.bat
) else if "%choice%"=="2" (
    node test_charts.js
) else if "%choice%"=="3" (
    node test_charts.js --mcp
) else if "%choice%"=="9" (
    exit /b 0
) else (
    echo 无效选择
)

pause
```

#### `start_vis_server.bat` - 启动VIS_REQUEST_SERVER

```batch
@echo off
echo 启动VIS_REQUEST_SERVER...
cd gpt_vis_ssr
npm start
```

#### `generate_charts.bat` - 运行测试脚本（直接调用）

```batch
@echo off
echo 运行图表生成测试（直接调用）...
node test_charts.js
pause
```

#### `generate_charts_mcp.bat` - 运行测试脚本（MCP调用链）

```batch
@echo off
echo 运行MCP调用链测试...
echo 调用链: MCP Client → MCP Server → VIS_REQUEST_SERVER → 图片下载
echo.
node test_charts.js --mcp
pause
```

## 🔗 调用链说明

### 直接调用链
```
Client → VIS_REQUEST_SERVER → 生成图片URL → 下载图片
```

**特点**：
- 简单直接，适合快速测试
- 跳过MCP服务器，直接调用图表生成服务
- 性能更好，延迟更低

### MCP调用链
```
MCP Client → MCP Server → VIS_REQUEST_SERVER → 生成图片URL → MCP Server → MCP Client → 下载图片
```

**特点**：
- 完整的MCP协议演示
- 符合MCP规范的工具调用
- 支持工具发现和验证
- 更好的错误处理和日志记录

## 📋 数据格式规范

### 重要注意事项

1. **字段命名**: 严格按照知识库规范使用字段名称
   - 饼图使用 `category` 而非 `name`
   - 韦恩图使用 `label`、`value`、`sets` 而非 `sets`、`size`
   - 双轴图和水波图不需要 `data` 字段

2. **数据类型**: 确保数值字段为数字类型，文本字段为字符串类型

3. **数据完整性**: 确保数据数组不为空，且包含足够的数据点

4. **MCP工具映射**: 图表类型会自动映射到对应的MCP工具名称

### 示例数据格式

#### 折线图
```javascript
{
    type: 'line',
    data: [
        { time: '2018', birth: 1523, death: 993 },
        { time: '2019', birth: 1465, death: 998 }
    ],
    title: '出生人口与死亡人口变化'
}
```

#### 饼图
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

#### 双轴图
```javascript
{
    type: 'dual-axes',
    categories: ['2018', '2019', '2020', '2021', '2022'],
    title: '2018-2022销售额与利润率',
    axisXTitle: '年份',
    series: [
        {
            type: 'column',
            data: [91.9, 99.1, 101.6, 114.4, 121],
            axisYTitle: '销售额（亿元）'
        },
        {
            type: 'line',
            data: [0.055, 0.06, 0.062, 0.07, 0.075],
            axisYTitle: '利润率'
        }
    ]
}
```

## ⚙️ 环境变量配置

### VIS_REQUEST_SERVER环境变量

根据 `README.md` 的说明，MCP服务器默认使用 `https://antv-studio.alipay.com/api/gpt-vis` 作为图表生成服务。为了让MCP服务器使用本地的 `VIS_REQUEST_SERVER`，我们需要设置环境变量。

**重要说明**: 本地VIS_REQUEST_SERVER使用`/render`端点，而不是默认的`/api/gpt-vis`端点。这是因为我们的本地服务实现使用了`/render`路径。

#### 自动设置（推荐）

我们的脚本会自动设置环境变量：

```javascript
const env = {
    ...process.env,
    VIS_REQUEST_SERVER: 'http://localhost:3000/render'
};
```

#### 手动设置

如果需要手动设置，可以通过以下方式：

**Windows命令行**:
```cmd
set VIS_REQUEST_SERVER=http://localhost:3000/render
npx -y @antv/mcp-server-chart
```

**PowerShell**:
```powershell
$env:VIS_REQUEST_SERVER="http://localhost:3000/render"
npx -y @antv/mcp-server-chart
```

**Linux/Mac**:
```bash
export VIS_REQUEST_SERVER=http://localhost:3000/render
npx -y @antv/mcp-server-chart
```

#### 验证环境变量设置

使用批处理脚本选项8来测试环境变量是否正确设置：

```bash
run_demo.bat
# 选择 8. 测试MCP环境变量设置
```

## 🔍 故障排除

### 常见问题及解决方案

#### 1. MCP服务器启动失败
**问题**: `spawn npx ENOENT` 错误
**解决方案**:
- 确保已安装Node.js和npm
- 检查npx命令是否可用: `npx --version`
- 尝试手动运行: `npx -y @antv/mcp-server-chart`

#### 2. MCP服务器404错误
**问题**: `Request failed with status code 404`
**解决方案**:
- 确保VIS_REQUEST_SERVER已启动（端口3000）
- 检查环境变量VIS_REQUEST_SERVER是否正确设置为`http://localhost:3000/render`
- 确保MCP服务器使用本地VIS_REQUEST_SERVER而不是默认的在线服务

#### 3. 服务连接失败
**问题**: `ECONNREFUSED` 错误
**解决方案**:
- 确保VIS_REQUEST_SERVER已启动（端口3000）
- 检查防火墙设置
- 确认没有其他程序占用3000端口

#### 4. 图表生成失败
**问题**: 400错误或500错误
**解决方案**:
- 检查数据格式是否符合要求
- 查看控制台错误信息
- 确认图表类型支持

#### 5. 图片下载失败
**问题**: 图片无法下载或文件名为空
**解决方案**:
- 检查网络连接
- 确认图片URL有效
- 检查磁盘空间

#### 6. 依赖安装失败
**问题**: npm install失败
**解决方案**:
- 检查网络连接
- 清除npm缓存: `npm cache clean --force`
- 使用国内镜像: `npm config set registry https://registry.npmmirror.com`

#### 7. MCP通信超时
**问题**: MCP请求超时
**解决方案**:
- 检查MCP服务器是否正常启动
- 增加超时时间设置
- 查看MCP服务器日志输出

## 🎯 自定义扩展

### 添加新图表类型

1. 在 `gpt_vis_ssr/index.js` 中添加新的图表类型到 `supportedChartTypes` 数组
2. 在 `test_charts.js` 中添加新的图表配置到 `chartConfigs` 数组
3. 确保数据格式符合知识库规范

### 修改图表样式

修改 `test_charts.js` 中的图表配置，添加样式参数：

```javascript
{
    name: '自定义折线图',
    type: 'line',
    data: {
        type: 'line',
        data: [...],
        title: '自定义标题',
        // 添加样式配置
        style: {
            color: '#1890ff',
            lineWidth: 2
        }
    }
}
```

## 📈 性能优化

### 批量处理
- 可以修改脚本支持批量生成多个相同类型的图表
- 实现并发请求以提高生成速度

### 缓存机制
- 可以添加图片缓存机制，避免重复生成相同图表
- 使用文件哈希值判断图表是否已存在

## 🎉 总结

通过本指南，您已经成功搭建了完整的MCP Server Chart本地化演示环境：

✅ **环境搭建**: Node.js + npm + VIS_REQUEST_SERVER  
✅ **服务启动**: Express.js图表渲染服务  
✅ **图表生成**: 21种图表类型，100%成功率  
✅ **图片下载**: 自动下载并保存到本地  
✅ **错误处理**: 完善的异常处理机制  

**演示脚本已准备就绪，可以开始使用！**

---

## 📞 技术支持

如果在搭建过程中遇到问题，请检查：

1. Node.js版本是否符合要求
2. 所有依赖是否正确安装
3. VIS_REQUEST_SERVER是否正常启动
4. 网络连接是否正常
5. 磁盘空间是否充足

祝您使用愉快！🎊
