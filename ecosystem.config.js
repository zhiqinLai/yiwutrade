module.exports = {
    apps: [
        {
            name: "yiwutrade",        // 应用名称（自定义）
            script: "/root/iyiwutrade/node_modules/.bin/next", // 直接使用项目内的 next 二进制
            args: "start -p 7007",      // 指定端口. // 启动命令
            interpreter: "/root/.tnvm/versions/node/v24.12.0/bin/node",
            cwd: "/root/iyiwutrade", // 项目绝对路径
            instances: 1,        // 使用所有 CPU 核心
            exec_mode: "fork",  // 使用 fork 模式
            autorestart: true,       // 崩溃自动重启
            watch: false,            // 禁用文件监听
            max_memory_restart: "1G", // 内存超限自动重启
            env: {
                NODE_ENV: "production",
                // Next.js 特定优化
                __NEXT_PRIVATE_PREBUNDLED_REACT: "experimental",
                EXPERIMENTAL_AGGRESSIVE_MEMORY_OPTIMIZATIONS: "true"
            },
            error_file: "/root/logs/pm2/yiwutrade-error.log",
            out_file: "/root/logs/pm2/yiwutrade-out.log",
            log_date_format: "YYYY-MM-DD HH:mm:ss",  // 添加时间戳
            merge_logs: true,                       // 合并集群日志
        },
    ],
};