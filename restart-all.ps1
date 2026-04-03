# 监督纪实工作平台 - 全栈服务重启脚本
Write-Host "重启监督纪实工作平台全栈服务..." -ForegroundColor Green

# 先停止所有服务
Write-Host "停止所有服务..." -ForegroundColor Yellow
& "$PSScriptRoot\stop-all.ps1"

# 等待进程完全停止
Start-Sleep -Seconds 3

# 启动所有服务
Write-Host "启动所有服务..." -ForegroundColor Cyan
& "$PSScriptRoot\start-all.ps1"

Write-Host "全栈服务重启完成!" -ForegroundColor Green