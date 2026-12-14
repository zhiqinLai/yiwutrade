/** @type {import('next').NextConfig} */

const nextConfig = {
    reactStrictMode: true,

    transpilePackages: ['@ant-design', 'antd', 'rc-*'],

    // 配置图片域名（如果使用外部图片）
    images: {
        unoptimized: true,
        // domains: ['macdn.microants.cn', 'public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com', 'gips0.baidu.com'],
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com',
                pathname: '/PC/yiwuTrade/admin/logo.png', // 精确控制允许路径
            },
            {
                protocol: 'https',
                hostname: 'public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com',
                pathname: '/**',
            },
            // 添加其他需要的域名
            {
                protocol: 'https',
                hostname: 'macdn.microants.cn',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'gips0.baidu.com',
                pathname: '/**',
            }
        ],
        dangerouslyAllowSVG: true,
        contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    },

    headers: async () => [
        {
            source: '/(.*)',
            headers: [
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                { key: 'X-Content-Type-Options', value: 'nosniff' }
            ],
        },
    ],

    // 新增代理配置
    async rewrites() {
        return [
            {
                source: '/api/:path*',  // 匹配所有/m开头的请求
                destination: `${process.env.NEXT_PUBLIC_API_BASE}`,
            },
        ];
    },

    productionBrowserSourceMaps: true, // 默认false，生产环境需要开启

    experimental: {
        optimizeCss: true,
        webpackBuildWorker: true,
    },

    generateEtags: false,
    compress: true,
    poweredByHeader: false,
    onDemandEntries: {
        maxInactiveAge: 60 * 1000 * 5,
        pagesBufferLength: 10,
    }

};

export default nextConfig;
