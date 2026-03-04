@echo off
REM 启动一个简单的 HTTP 服务器，监听 8000 端口，目录为本脚本所在目录的 src 子目录
pushd "%~dp0src"
python -m http.server 8000
popd
