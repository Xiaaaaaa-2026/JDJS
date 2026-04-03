# 监督纪实工作平台 - 后端服务重启脚本
Write-Host "重启监督纪实工作平台后端服务..." -ForegroundColor Green

# 先停止后端服务
Write-Host "停止后端服务..." -ForegroundColor Yellow
& "$PSScriptRoot\stop-backend.ps1"

# 等待进程完全停止
Start-Sleep -Seconds 2

# 启动后端服务
Write-Host "启动后端服务..." -ForegroundColor Cyan
& "$PSScriptRoot\start-backend.ps1"

Write-Host "后端服务重启完成!" -ForegroundColor Green