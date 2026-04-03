# 监督纪实工作平台 - 前端服务启动脚本
Write-Host "启动监督纪实工作平台前端服务..." -ForegroundColor Green

# 切换到前端目录
Set-Location "$PSScriptRoot\front"

# 检查是否已安装依赖
if (-not (Test-Path "node_modules")) {
    Write-Host "正在安装前端依赖..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "依赖安装失败!" -ForegroundColor Red
        exit 1
    }
}

# 启动前端开发服务器
Write-Host "启动前端开发服务器..." -ForegroundColor Cyan
npm run dev

Write-Host "前端服务已启动!" -ForegroundColor Green
Write-Host "访问地址: http://localhost:5173" -ForegroundColor Yellow