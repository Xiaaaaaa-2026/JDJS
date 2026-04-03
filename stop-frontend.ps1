# 监督纪实工作平台 - 前端服务停止脚本
Write-Host "停止监督纪实工作平台前端服务..." -ForegroundColor Green

# 查找并终止前端服务进程
$frontendProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object {
    $_.Path -like "*vite*" -or 
    ($_.CommandLine -like "*vite*" -and $_.CommandLine -like "*front*")
}

if ($frontendProcesses) {
    foreach ($process in $frontendProcesses) {
        Write-Host "终止前端进程 PID: $($process.Id)" -ForegroundColor Yellow
        Stop-Process -Id $process.Id -Force
    }
    Write-Host "前端服务已停止" -ForegroundColor Green
} else {
    Write-Host "未找到运行的前端服务" -ForegroundColor Yellow
}