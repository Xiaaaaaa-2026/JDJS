# 监督纪实工作平台 - 后端服务启动脚本
Write-Host "启动监督纪实工作平台后端服务..." -ForegroundColor Green

# 切换到后端目录
Set-Location "$PSScriptRoot\server"

# 检查是否已安装依赖
if (-not (Test-Path "node_modules")) {
    Write-Host "正在安装后端依赖..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "依赖安装失败!" -ForegroundColor Red
        exit 1
    }
}

# 启动后端服务器
Write-Host "启动后端API服务器..." -ForegroundColor Cyan
npm run dev

Write-Host "后端服务已启动!" -ForegroundColor Green
Write-Host "API地址: http://localhost:3001" -ForegroundColor Yellow