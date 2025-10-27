const { spawn } = require('child_process');

// 测试MCP服务器启动
async function testMCPServer() {
    console.log('测试MCP服务器启动...');
    console.log('命令: npx -y @antv/mcp-server-chart');
    
    return new Promise((resolve, reject) => {
        const process = spawn('npx', ['-y', '@antv/mcp-server-chart'], {
            stdio: ['pipe', 'pipe', 'pipe'],
            shell: true
        });

        let output = '';
        let errorOutput = '';

        process.stdout.on('data', (data) => {
            output += data.toString();
            console.log('输出:', data.toString());
        });

        process.stderr.on('data', (data) => {
            errorOutput += data.toString();
            console.log('错误:', data.toString());
        });

        process.on('error', (error) => {
            console.error('进程启动失败:', error.message);
            reject(error);
        });

        process.on('spawn', () => {
            console.log('✓ MCP服务器进程已启动');
            // 等待3秒后关闭进程
            setTimeout(() => {
                process.kill();
                console.log('✓ MCP服务器测试完成');
                resolve();
            }, 3000);
        });

        process.on('close', (code) => {
            console.log(`进程退出，代码: ${code}`);
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(`进程异常退出，代码: ${code}`));
            }
        });
    });
}

// 运行测试
testMCPServer().catch(error => {
    console.error('测试失败:', error.message);
    process.exit(1);
});
