@echo off
set "F=%~dp0Saltgrave.html"
for %%B in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe") do if exist %%B (start "" %%B --app="file:///%F:\=/%" & exit /b)
start "" "%F%"
