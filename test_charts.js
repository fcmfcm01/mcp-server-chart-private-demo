const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// 配置
const SERVER_URL = 'http://localhost:3000/render';
const OUTPUT_DIR = path.join(__dirname, 'generated_charts');
const IMAGES_DIR = path.join(OUTPUT_DIR, 'images');

// MCP配置
const USE_MCP = process.env.USE_MCP === 'true' || process.argv.includes('--mcp');
const MCP_SERVER_COMMAND = 'npx';
const MCP_SERVER_ARGS = ['-y', '@antv/mcp-server-chart'];

// 确保目录存在
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}
if (!fs.existsSync(IMAGES_DIR)) {
    fs.mkdirSync(IMAGES_DIR, { recursive: true });
}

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
            console.log(`命令: ${MCP_SERVER_COMMAND} ${MCP_SERVER_ARGS.join(' ')}`);
            
            // 设置环境变量，使用本地VIS_REQUEST_SERVER
            const env = {
                ...process.env,
                VIS_REQUEST_SERVER: SERVER_URL
            };
            
            console.log(`设置VIS_REQUEST_SERVER环境变量: ${SERVER_URL}`);

            try {
                this.serverProcess = spawn(MCP_SERVER_COMMAND, MCP_SERVER_ARGS, {
                    env,
                    stdio: ['pipe', 'pipe', 'pipe'],
                    shell: true  // 在Windows上使用shell来执行命令
                });

                this.serverProcess.on('error', (error) => {
                    console.error('MCP服务器启动失败:', error.message);
                    console.error('请确保已安装Node.js和npm');
                    console.error('可以尝试手动运行: npx -y @antv/mcp-server-chart');
                    reject(error);
                });

                this.serverProcess.on('spawn', () => {
                    console.log('✓ MCP服务器启动成功');
                    // 等待服务器完全启动
                    setTimeout(resolve, 2000);
                });

                this.serverProcess.stderr.on('data', (data) => {
                    const logMessage = data.toString();
                    if (logMessage.includes('error') || logMessage.includes('Error')) {
                        console.error('MCP服务器错误:', logMessage);
                    } else {
                        console.log('MCP服务器日志:', logMessage);
                    }
                });
            } catch (error) {
                console.error('创建MCP服务器进程失败:', error.message);
                reject(error);
            }
        });
    }

    // 停止MCP服务器
    async stopServer() {
        if (this.serverProcess) {
            console.log('停止MCP服务器...');
            this.serverProcess.kill();
            this.serverProcess = null;
            console.log('✓ MCP服务器已停止');
        }
    }

    // 发送MCP请求
    async sendRequest(method, params = {}) {
        const request = {
            jsonrpc: '2.0',
            id: ++this.requestId,
            method,
            params
        };

        return new Promise((resolve, reject) => {
            if (!this.serverProcess) {
                reject(new Error('MCP服务器未启动'));
                return;
            }

            let responseData = '';
            let errorData = '';

            const timeout = setTimeout(() => {
                reject(new Error('请求超时'));
            }, 30000);

            const onData = (data) => {
                responseData += data.toString();
                
                // 尝试解析JSON响应
                try {
                    const lines = responseData.split('\n');
                    for (const line of lines) {
                        if (line.trim()) {
                            const response = JSON.parse(line);
                            if (response.id === request.id) {
                                clearTimeout(timeout);
                                this.serverProcess.stdout.removeListener('data', onData);
                                this.serverProcess.stderr.removeListener('data', onError);
                                resolve(response);
                                return;
                            }
                        }
                    }
                } catch (e) {
                    // 继续等待更多数据
                }
            };

            const onError = (data) => {
                errorData += data.toString();
            };

            this.serverProcess.stdout.on('data', onData);
            this.serverProcess.stderr.on('data', onError);

            // 发送请求
            this.serverProcess.stdin.write(JSON.stringify(request) + '\n');
        });
    }

    // 获取可用工具列表
    async listTools() {
        try {
            const response = await this.sendRequest('tools/list');
            return response.result?.tools || [];
        } catch (error) {
            console.error('获取工具列表失败:', error.message);
            return [];
        }
    }

    // 调用工具生成图表
    async callTool(toolName, args) {
        try {
            const response = await this.sendRequest('tools/call', {
                name: toolName,
                arguments: args
            });

            if (response.error) {
                throw new Error(response.error.message);
            }

            return response.result;
        } catch (error) {
            console.error(`调用工具 ${toolName} 失败:`, error.message);
            throw error;
        }
    }
}

// 图表配置映射 - 将图表类型映射到MCP工具名称
const CHART_TOOL_MAP = {
    'line': 'generate_line_chart',
    'column': 'generate_column_chart',
    'bar': 'generate_bar_chart',
    'pie': 'generate_pie_chart',
    'scatter': 'generate_scatter_chart',
    'area': 'generate_area_chart',
    'radar': 'generate_radar_chart',
    'dual-axes': 'generate_dual_axes_chart',
    'funnel': 'generate_funnel_chart',
    'liquid': 'generate_liquid_chart',
    'word-cloud': 'generate_word_cloud_chart',
    'histogram': 'generate_histogram_chart',
    'boxplot': 'generate_boxplot_chart',
    'violin': 'generate_violin_chart',
    'sankey': 'generate_sankey_chart',
    'treemap': 'generate_treemap_chart',
    'venn': 'generate_venn_chart',
    'mind-map': 'generate_mind_map',
    'flow-diagram': 'generate_flow_diagram',
    'network-graph': 'generate_network_graph',
    'organization-chart': 'generate_organization_chart'
};

// 测试数据配置 - 基于知识库规范
const chartConfigs = [
    {
        name: '折线图',
        type: 'line',
        data: {
            data: [
                { time: '2015年', value: 1700, group: '出生人口' },
                { time: '2015年', value: 965, group: '死亡人口' },
                { time: '2016年', value: 1500, group: '出生人口' },
                { time: '2016年', value: 846, group: '死亡人口' },
                { time: '2017年', value: 1200, group: '出生人口' },
                { time: '2017年', value: 782, group: '死亡人口' }
            ],
            title: '出生人口与死亡人口变化',
            axisXTitle: '年份',
            axisYTitle: '人口（万人）'
        }
    },
    {
        name: '柱状图',
        type: 'column',
        data: {
            data: [
                { category: '2015年', value: 80 },
                { category: '2016年', value: 140 },
                { category: '2017年', value: 220 }
            ],
            title: '海底捞公司外卖收入',
            axisXTitle: '年份',
            axisYTitle: '金额（百万元）'
        }
    },
    {
        name: '条形图',
        type: 'bar',
        data: {
            data: [
                { category: '第一产业', value: 7200.0 },
                { category: '第二产业', value: 36600.0 },
                { category: '第三产业', value: 41000.0 }
            ],
            axisXTitle: 'name',
            axisYTitle: 'industrial'
        }
    },
    {
        name: '饼图',
        type: 'pie',
        data: {
            data: [
                { category: '火锅', value: 22 },
                { category: '自助餐', value: 12 },
                { category: '小吃快餐', value: 8 },
                { category: '西餐', value: 6 },
                { category: '其它', value: 44 }
            ],
            title: '餐饮业营收额占比'
        }
    },
    {
        name: '散点图',
        type: 'scatter',
        data: {
            data: [
                { x: 10, y: 15 },
                { x: 20, y: 25 },
                { x: 30, y: 35 },
                { x: 40, y: 45 }
            ],
            title: '广告支出与销售额关系'
        }
    },
    {
        name: '面积图',
        type: 'area',
        data: {
            data: [
                { time: '2024-01', value: 100 },
                { time: '2024-02', value: 120 },
                { time: '2024-03', value: 150 },
                { time: '2024-04', value: 180 },
                { time: '2024-05', value: 200 }
            ],
            title: '用户增长趋势',
            axisXTitle: '月份',
            axisYTitle: '用户数（万）'
        }
    },
    {
        name: '雷达图',
        type: 'radar',
        data: {
            data: [
                { name: '性能', value: 80 },
                { name: '易用性', value: 90 },
                { name: '功能', value: 70 },
                { name: '设计', value: 85 },
                { name: '稳定性', value: 75 }
            ],
            title: '产品评价雷达图'
        }
    },
    {
        name: '双轴图',
        type: 'dual-axes',
        data: {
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
    },
    {
        name: '漏斗图',
        type: 'funnel',
        data: {
            data: [
                { category: '访问', value: 1000 },
                { category: '咨询', value: 600 },
                { category: '下单', value: 300 },
                { category: '成交', value: 120 }
            ],
            title: '销售漏斗'
        }
    },
    {
        name: '水波图',
        type: 'liquid',
        data: {
            percent: 0.75,
            title: '任务完成度'
        }
    },
    {
        name: '词云图',
        type: 'word-cloud',
        data: {
            data: [
                { text: '环保', value: 10 },
                { text: '气候变化', value: 8 },
                { text: '可再生能源', value: 6 },
                { text: '碳排放', value: 5 },
                { text: '绿色生活', value: 4 }
            ],
            title: '环保主题词云'
        }
    },
    {
        name: '直方图',
        type: 'histogram',
        data: {
            data: [78, 88, 60, 100, 95],
            binNumber: 5,
            title: '成绩分布'
        }
    },
    {
        name: '箱线图',
        type: 'boxplot',
        data: {
            data: [
                { category: '班级A', value: 15 },
                { category: '班级A', value: 18 },
                { category: '班级A', value: 22 },
                { category: '班级A', value: 27 },
                { category: '班级A', value: 35 },
                { category: '班级B', value: 10 },
                { category: '班级B', value: 14 },
                { category: '班级B', value: 19 },
                { category: '班级B', value: 23 },
                { category: '班级B', value: 30 }
            ],
            title: '成绩分布'
        }
    },
    {
        name: '小提琴图',
        type: 'violin',
        data: {
            data: [
                { category: '班级A', value: 15 },
                { category: '班级A', value: 18 },
                { category: '班级A', value: 22 },
                { category: '班级A', value: 27 },
                { category: '班级A', value: 35 },
                { category: '班级B', value: 10 },
                { category: '班级B', value: 14 },
                { category: '班级B', value: 19 },
                { category: '班级B', value: 23 },
                { category: '班级B', value: 30 }
            ],
            title: '成绩分布'
        }
    },
    {
        name: '桑基图',
        type: 'sankey',
        data: {
            data: [
                { source: '煤炭', target: '发电厂', value: 120 },
                { source: '天然气', target: '发电厂', value: 80 },
                { source: '发电厂', target: '工业', value: 100 },
                { source: '发电厂', target: '居民', value: 60 },
                { source: '发电厂', target: '商业', value: 40 }
            ],
            nodeAlign: 'justify',
            title: '能源流动关系'
        }
    },
    {
        name: '矩阵树图',
        type: 'treemap',
        data: {
            data: [
                {
                    name: 'A',
                    value: 100,
                    children: [
                        { name: 'A1', value: 40 },
                        { name: 'A2', value: 30 },
                        { name: 'A3', value: 30 }
                    ]
                },
                {
                    name: 'B',
                    value: 80,
                    children: [
                        { name: 'B1', value: 50 },
                        { name: 'B2', value: 30 }
                    ]
                }
            ],
            title: '公司部门人员分布'
        }
    },
    {
        name: '韦恩图',
        type: 'venn',
        data: {
            data: [
                { label: 'A', value: 12, sets: ['A'] },
                { label: 'B', value: 12, sets: ['B'] },
                { label: 'AB', value: 2, sets: ['A', 'B'] }
            ],
            title: '集合关系图'
        }
    },
    {
        name: '思维导图',
        type: 'mind-map',
        data: {
            data: {
                name: '项目计划',
                children: [
                    {
                        name: '研究阶段',
                        children: [{ name: '市场调研' }, { name: '技术可行性分析' }]
                    },
                    {
                        name: '设计阶段',
                        children: [{ name: '产品功能确定' }, { name: 'UI设计' }]
                    },
                    {
                        name: '开发阶段',
                        children: [{ name: '编写代码' }, { name: '单元测试' }]
                    },
                    {
                        name: '测试阶段',
                        children: [{ name: '功能测试' }, { name: '性能测试' }]
                    }
                ]
            }
        }
    },
    {
        name: '流程图',
        type: 'flow-diagram',
        data: {
            data: {
                nodes: [
                    { name: '客户下单' },
                    { name: '系统生成订单' },
                    { name: '仓库拣货' },
                    { name: '仓库打包' },
                    { name: '物流配送' },
                    { name: '客户收货' }
                ],
                edges: [
                    { source: '客户下单', target: '系统生成订单' },
                    { source: '系统生成订单', target: '仓库拣货' },
                    { source: '仓库拣货', target: '仓库打包' },
                    { source: '仓库打包', target: '物流配送' },
                    { source: '物流配送', target: '客户收货' }
                ]
            }
        }
    },
    {
        name: '网络图',
        type: 'network-graph',
        data: {
            data: {
                nodes: [
                    { name: '哈利·波特' },
                    { name: '赫敏·格兰杰' },
                    { name: '罗恩·韦斯莱' },
                    { name: '伏地魔' }
                ],
                edges: [
                    { source: '哈利·波特', target: '赫敏·格兰杰', name: '朋友' },
                    { source: '哈利·波特', target: '罗恩·韦斯莱', name: '朋友' },
                    { source: '哈利·波特', target: '伏地魔', name: '敌人' },
                    { source: '伏地魔', target: '哈利·波特', name: '试图杀死' }
                ]
            }
        }
    },
    {
        name: '组织架构图',
        type: 'organization-chart',
        data: {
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
                            },
                            {
                                name: 'Diana White',
                                description: 'Software Engineer'
                            }
                        ]
                    },
                    {
                        name: 'Eve Black',
                        description: 'IT Support Department Head',
                        children: [
                            {
                                name: 'Frank Green',
                                description: 'IT Support Specialist'
                            },
                            {
                                name: 'Grace Blue',
                                description: 'IT Support Specialist'
                            }
                        ]
                    }
                ]
            }
        }
    }
];

// 生成图表函数 - 直接调用VIS_REQUEST_SERVER
async function generateChartDirect(chartConfig) {
    try {
        console.log(`正在生成${chartConfig.name}...`);
        
        // 添加type字段用于VIS_REQUEST_SERVER
        const requestData = {
            type: chartConfig.type,
            ...chartConfig.data
        };
        
        // 调用VIS_REQUEST_SERVER生成图表
        const response = await axios.post(`${SERVER_URL}/render`, requestData, {
            headers: {
                'Content-Type': 'application/json'
            },
            timeout: 30000 // 30秒超时
        });

        if (response.data.success && response.data.resultObj) {
            const imageUrl = response.data.resultObj;
            console.log(`✓ ${chartConfig.name}生成成功: ${imageUrl}`);
            
            // 下载图片
            await downloadImage(imageUrl, chartConfig.name);
            
            return {
                success: true,
                name: chartConfig.name,
                url: imageUrl
            };
        } else {
            console.log(`✗ ${chartConfig.name}生成失败: ${response.data.errorMessage || '未知错误'}`);
            return {
                success: false,
                name: chartConfig.name,
                error: response.data.errorMessage || '未知错误'
            };
        }
    } catch (error) {
        console.log(`✗ ${chartConfig.name}生成失败: ${error.message}`);
        return {
            success: false,
            name: chartConfig.name,
            error: error.message
        };
    }
}

// 生成图表函数 - 通过MCP调用
async function generateChartViaMCP(mcpClient, chartConfig) {
    try {
        console.log(`正在生成${chartConfig.name}...`);
        
        const toolName = CHART_TOOL_MAP[chartConfig.type];
        if (!toolName) {
            throw new Error(`不支持的图表类型: ${chartConfig.type}`);
        }

        // 通过MCP调用工具生成图表
        const result = await mcpClient.callTool(toolName, chartConfig.data);
        
        if (result && result.content && result.content[0] && result.content[0].text) {
            const imageUrl = result.content[0].text;
            console.log(`✓ ${chartConfig.name}生成成功: ${imageUrl}`);
            
            // 下载图片
            await downloadImage(imageUrl, chartConfig.name);
            
            return {
                success: true,
                name: chartConfig.name,
                url: imageUrl
            };
        } else {
            throw new Error('MCP返回结果格式异常');
        }
    } catch (error) {
        console.log(`✗ ${chartConfig.name}生成失败: ${error.message}`);
        return {
            success: false,
            name: chartConfig.name,
            error: error.message
        };
    }
}

// 下载图片函数
async function downloadImage(imageUrl, chartName) {
    try {
        const response = await axios.get(imageUrl, {
            responseType: 'stream',
            timeout: 30000
        });

        // 处理文件名，保留中文字符，替换特殊字符
        const fileName = `${chartName.replace(/[<>:"/\\|?*]/g, '_').replace(/\s+/g, '_')}.png`;
        const filePath = path.join(IMAGES_DIR, fileName);
        
        const writer = fs.createWriteStream(filePath);
        response.data.pipe(writer);

        return new Promise((resolve, reject) => {
            writer.on('finish', () => {
                console.log(`  └─ 图片已下载: ${fileName}`);
                resolve(filePath);
            });
            writer.on('error', reject);
        });
    } catch (error) {
        console.log(`  └─ 图片下载失败: ${error.message}`);
        throw error;
    }
}

// 获取支持的图表类型
async function getSupportedChartTypes() {
    try {
        const response = await axios.get(`${SERVER_URL}/supported-charts`, { timeout: 5000 });
        return response.data.supportedChartTypes || [];
    } catch (error) {
        console.log('⚠️ 无法获取支持的图表类型列表');
        return [];
    }
}

// 测试服务连接
async function testConnection() {
    try {
        console.log('测试服务连接...');
        
        // 首先测试健康检查端点
        const healthResponse = await axios.get(`${SERVER_URL}/health`, { timeout: 5000 });
        if (healthResponse.data.status === 'healthy') {
            console.log('✓ 服务连接正常');
            console.log(`✓ 支持 ${healthResponse.data.supportedChartTypes.length} 种图表类型`);
            return true;
        }
    } catch (error) {
        // 如果健康检查失败，尝试使用POST请求测试/render端点
        try {
            const testData = {
                type: 'line',
                data: [
                    { time: '2024-01', value: 100 },
                    { time: '2024-02', value: 150 }
                ],
                title: '连接测试'
            };
            
            const response = await axios.post(`${SERVER_URL}/render`, testData, {
                headers: {
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });
            
            if (response.data.success) {
                console.log('✓ 服务连接正常');
                return true;
            } else {
                console.log('✗ 服务响应异常:', response.data.errorMessage);
                return false;
            }
        } catch (postError) {
            if (postError.code === 'ECONNREFUSED') {
                console.log('✗ 服务连接失败，请确保VIS_REQUEST_SERVER已启动');
                console.log('  启动命令: cd gpt_vis_ssr && npm start');
            } else if (postError.code === 'ECONNRESET') {
                console.log('✗ 服务连接被重置，请检查服务状态');
            } else if (postError.code === 'ETIMEDOUT') {
                console.log('✗ 服务连接超时，请检查服务是否正常运行');
            } else {
                console.log('✗ 服务连接失败:', postError.message);
            }
            return false;
        }
    }
}

// 主函数
async function main() {
    console.log('==========================================');
    console.log('图表生成测试开始');
    console.log('==========================================');
    
    if (USE_MCP) {
        console.log('🔗 使用MCP调用链: MCP Client → MCP Server → VIS_REQUEST_SERVER → 图片下载');
    } else {
        console.log('🔗 使用直接调用链: Client → VIS_REQUEST_SERVER → 图片下载');
    }
    console.log('==========================================');
    
    let mcpClient = null;
    
    try {
        if (USE_MCP) {
            // 启动MCP服务器
            mcpClient = new MCPClient();
            await mcpClient.startServer();
            
            // 获取可用工具列表
            console.log('\n获取MCP服务器工具列表...');
            const tools = await mcpClient.listTools();
            console.log(`✓ 发现 ${tools.length} 个可用工具`);
            
            // 过滤出支持的图表类型
            const supportedCharts = chartConfigs.filter(chart => {
                const toolName = CHART_TOOL_MAP[chart.type];
                return toolName && tools.some(tool => tool.name === toolName);
            });

            const unsupportedCharts = chartConfigs.filter(chart => {
                const toolName = CHART_TOOL_MAP[chart.type];
                return !toolName || !tools.some(tool => tool.name === toolName);
            });

            console.log(`\n准备测试 ${chartConfigs.length} 种图表类型:`);
            console.log(`✓ 支持的图表: ${supportedCharts.length} 种`);
            if (unsupportedCharts.length > 0) {
                console.log(`⚠️ 不支持的图表: ${unsupportedCharts.length} 种`);
                unsupportedCharts.forEach(chart => {
                    console.log(`   - ${chart.name} (${chart.type})`);
                });
            }

            console.log('\n开始生成图表...\n');
            
            const results = [];
            
            // 逐个生成支持的图表
            for (const chartConfig of supportedCharts) {
                const result = await generateChartViaMCP(mcpClient, chartConfig);
                results.push(result);
                
                // 添加延迟避免请求过快
                await new Promise(resolve => setTimeout(resolve, 1000));
            }

            // 记录不支持的图表
            unsupportedCharts.forEach(chart => {
                results.push({
                    success: false,
                    name: chart.name,
                    error: `图表类型 ${chart.type} 不被支持`
                });
            });

            // 输出结果统计
            console.log('\n==========================================');
            console.log('测试完成！');
            console.log('==========================================');
            
            const successCount = results.filter(r => r.success).length;
            const failCount = results.filter(r => !r.success).length;
            
            console.log(`成功: ${successCount} 个`);
            console.log(`失败: ${failCount} 个`);
            
            if (successCount > 0) {
                console.log(`\n图片保存位置: ${IMAGES_DIR}`);
            }
            
            if (failCount > 0) {
                console.log('\n失败的图表:');
                results.filter(r => !r.success).forEach(r => {
                    console.log(`- ${r.name}: ${r.error}`);
                });
            }
        } else {
            // 直接调用VIS_REQUEST_SERVER
            // 测试连接
            const isConnected = await testConnection();
            if (!isConnected) {
                process.exit(1);
            }

            // 获取支持的图表类型
            const supportedTypes = await getSupportedChartTypes();
            
            // 过滤出支持的图表类型
            const supportedCharts = chartConfigs.filter(chart => {
                if (supportedTypes.length === 0) {
                    return true; // 如果无法获取支持列表，则尝试所有图表
                }
                return supportedTypes.includes(chart.type);
            });

            const unsupportedCharts = chartConfigs.filter(chart => {
                if (supportedTypes.length === 0) {
                    return false;
                }
                return !supportedTypes.includes(chart.type);
            });

            console.log(`\n准备测试 ${chartConfigs.length} 种图表类型:`);
            console.log(`✓ 支持的图表: ${supportedCharts.length} 种`);
            if (unsupportedCharts.length > 0) {
                console.log(`⚠️ 不支持的图表: ${unsupportedCharts.length} 种`);
                unsupportedCharts.forEach(chart => {
                    console.log(`   - ${chart.name} (${chart.type})`);
                });
            }

            console.log('\n开始生成图表...\n');
            
            const results = [];
            
            // 逐个生成支持的图表
            for (const chartConfig of supportedCharts) {
                const result = await generateChartDirect(chartConfig);
                results.push(result);
                
                // 添加延迟避免请求过快
                await new Promise(resolve => setTimeout(resolve, 1000));
            }

            // 记录不支持的图表
            unsupportedCharts.forEach(chart => {
                results.push({
                    success: false,
                    name: chart.name,
                    error: `图表类型 ${chart.type} 不被支持`
                });
            });

            // 输出结果统计
            console.log('\n==========================================');
            console.log('测试完成！');
            console.log('==========================================');
            
            const successCount = results.filter(r => r.success).length;
            const failCount = results.filter(r => !r.success).length;
            
            console.log(`成功: ${successCount} 个`);
            console.log(`失败: ${failCount} 个`);
            
            if (successCount > 0) {
                console.log(`\n图片保存位置: ${IMAGES_DIR}`);
            }
            
            if (failCount > 0) {
                console.log('\n失败的图表:');
                results.filter(r => !r.success).forEach(r => {
                    console.log(`- ${r.name}: ${r.error}`);
                });
            }
        }

    } catch (error) {
        console.error('程序执行出错:', error.message);
    } finally {
        // 停止MCP服务器
        if (mcpClient) {
            await mcpClient.stopServer();
        }
    }
}

// 运行主函数
main().catch(error => {
    console.error('程序执行出错:', error.message);
    process.exit(1);
});
