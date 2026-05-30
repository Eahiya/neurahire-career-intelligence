# =============================================
# test_auth.ps1 — NeuraHire Backend Quick Tester
# =============================================

Write-Host "🔍 Testing NeuraHire Backend Authentication..." -ForegroundColor Cyan

# --- Step 1: Register ---
try {
    $registerResponse = Invoke-RestMethod -Uri "http://127.0.0.1:8000/auth/register" -Method POST -Headers @{ "Content-Type" = "application/x-www-form-urlencoded" } -Body 'name=PowerShellUser&email=pstester@example.com&password=TestPassword123' -ErrorAction Stop
    Write-Host "✅ Registration:" $registerResponse.message -ForegroundColor Green
} catch {
    Write-Host "⚠️ Registration may already exist or failed: $($_.Exception.Message)" -ForegroundColor Yellow
}

# --- Step 2: Login ---
try {
    $loginResponse = Invoke-RestMethod -Uri "http://127.0.0.1:8000/auth/login" -Method POST -Headers @{ "Content-Type" = "application/x-www-form-urlencoded" } -Body 'email=pstester@example.com&password=TestPassword123' -ErrorAction Stop
    $token = $loginResponse.token
    Write-Host "✅ Login successful for user:" $loginResponse.name -ForegroundColor Green
    Write-Host "🔐 Token retrieved successfully." -ForegroundColor Cyan
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit
}

# --- Step 3: Check Reports ---
try {
    $headers = New-Object "System.Collections.Generic.Dictionary[[String],[String]]"
    $headers.Add("Authorization", "Bearer $token")
    $reports = Invoke-RestMethod -Uri "http://127.0.0.1:8000/reports" -Headers $headers -ErrorAction Stop
    Write-Host "✅ Reports fetched successfully!" -ForegroundColor Green
    Write-Host ($reports | ConvertTo-Json -Depth 5)
} catch {
    Write-Host "❌ Failed to fetch reports: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "🎯 Backend authentication test completed!" -ForegroundColor Magenta
