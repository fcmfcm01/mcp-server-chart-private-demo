const { spawn } = require('child_process');

// 测试MCP服务器环境变量设置
async function testMCPWithEnv() {
    console.log('测试MCP服务器环境变量设置...');
    console.log('设置VIS_REQUEST_SERVER: http://localhost:3000');
    
    return new Promise((resolve, reject) => {
        const env = {
            ...process.env,
            VIS_REQUEST_SERVER: 'http://localhost:3000'
        };

        const process = spawn('npx', ['-y', '@antv/mcp-server-chart'], {
            env,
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
            console.log('环境变量VIS_REQUEST_SERVER已设置为: http://localhost:3000');
            
            // 等待5秒后关闭进程
            setTimeout(() => {
                process.kill();
                console.log('✓ MCP服务器环境变量测试完成');
                resolve();
            }, 5000);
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
testMCPWithEnv().catch(error => {
    console.error('测试失败:', error.message);
    process.exit(1);
});
