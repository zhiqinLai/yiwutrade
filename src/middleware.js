// src/middleware.js (或项目根目录的 middleware.ts)
import { NextResponse } from 'next/server'

export function middleware(request) {

    // 性能追踪开始
    const start = Date.now()

    // 1. 创建新的请求头副本
    const requestHeaders = new Headers(request.headers)

    // 2. 设置自定义路径头信息
    requestHeaders.set('x-current-path', request.nextUrl.pathname)

    // 3. 可选：添加其他全局头信息
    requestHeaders.set('x-request-time', new Date().toISOString())

    // 4. 创建基础响应对象
    const response = NextResponse.next({
        request: {
            headers: requestHeaders,
        },
    })

    // 计算中间件执行时长
    const duration = Date.now() - start;

    response.headers.set('x-middleware-duration', `${duration}ms`);

    console.log(`Middleware executed in ${duration}ms for path: ${request.nextUrl.pathname}`);

    return response;
}

// 配置中间件生效范围（可选）
export const config = {
    matcher: [
        /*
         * 匹配所有路径，排除以下内容：
         * - api (API routes)
         * - _next/static (静态文件)
         * - _next/image (图片优化)
         * - favicon.ico (网站图标)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
}