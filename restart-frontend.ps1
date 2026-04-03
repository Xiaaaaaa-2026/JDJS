# 监督纪实工作平台 - 前端服务重启脚本
Write-Host "重启监督纪实工作平台前端服务..." -ForegroundColor Green

# 先停止前端服务
Write-Host "停止前端服务..." -ForegroundColor Yellow
& "$PSScriptRoot\stop-frontend.ps1"

# 等待进程完全停止
Start-Sleep -Seconds 2

# 启动前端服务
Write-Host "启动前端服务..." -ForegroundColor Cyan
& "$PSScriptRoot\start-frontend.ps1"

Write-Host "前端服务重启完成!" -ForegroundColor Green