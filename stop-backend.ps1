# 监督纪实工作平台 - 后端服务停止脚本
Write-Host "停止监督纪实工作平台后端服务..." -ForegroundColor Green

# 查找并终止后端服务进程
$backendProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object {
    $_.Path -like "*server*" -or 
    ($_.CommandLine -like "*server.js*" -and $_.CommandLine -like "*server*")
}

if ($backendProcesses) {
    foreach ($process in $backendProcesses) {
        Write-Host "终止后端进程 PID: $($process.Id)" -ForegroundColor Yellow
        Stop-Process -Id $process.Id -Force
    }
    Write-Host "后端服务已停止" -ForegroundColor Green
} else {
    Write-Host "未找到运行的后端服务" -ForegroundColor Yellow
}