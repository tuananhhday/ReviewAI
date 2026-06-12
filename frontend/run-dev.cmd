@echo off
cd /d "%~dp0"
node scripts\clean-dev-cache.mjs
npm.cmd run dev
