# 监督纪实工作平台 - 全栈服务停止脚本
Write-Host "停止监督纪实工作平台全栈服务..." -ForegroundColor Green

# 停止前端服务
Write-Host "停止前端服务..." -ForegroundColor Cyan
& "$PSScriptRoot\stop-frontend.ps1"

# 停止后端服务
Write-Host "停止后端服务..." -ForegroundColor Cyan
& "$PSScriptRoot\stop-backend.ps1"

Write-Host "全栈服务已停止" -ForegroundColor Green