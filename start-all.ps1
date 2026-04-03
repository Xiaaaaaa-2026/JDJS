# 监督纪实工作平台 - 全栈服务启动脚本
Write-Host "启动监督纪实工作平台全栈服务..." -ForegroundColor Green

# 启动后端服务（后台运行）
Write-Host "启动后端服务..." -ForegroundColor Cyan
Start-Process PowerShell -ArgumentList "-NoExit", "-Command", "`$PSScriptRoot\start-backend.ps1" -WorkingDirectory "$PSScriptRoot"

# 等待后端服务启动
Write-Host "等待后端服务启动..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# 启动前端服务（前台运行）
Write-Host "启动前端服务..." -ForegroundColor Cyan
& "$PSScriptRoot\start-frontend.ps1"

Write-Host "全栈服务启动完成!" -ForegroundColor Green