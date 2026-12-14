// env-loader.js
const env = process.env.APP_ENV || 'dev';
const envFiles = {
    dev: '.env.local',
    stable: '.env.stable',
    production: '.env.production'
};

require('dotenv').config({ path: envFiles[env] });

const { execSync } = require('child_process');
const command = process.argv.slice(2).join(' ');

console.log(`🚀 使用环境: ${env} | 加载文件: ${envFiles[env]}`);
execSync(`next ${command}`, { stdio: 'inherit' });