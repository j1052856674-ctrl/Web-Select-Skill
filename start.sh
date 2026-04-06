#!/bin/bash

echo "🔍 网页采集工具 (Web Select Skill) 启动脚本"
echo "============================================="
echo
echo "正在安装依赖..."
echo
npm install

if [ $? -eq 0 ]; then
    echo "依赖安装成功！"
    echo
    echo "正在构建书签工具..."
    echo
    npm run build:bookmarklet
    
    if [ $? -eq 0 ]; then
        echo "书签工具构建成功！"
        echo
        echo "正在启动服务器..."
        echo
        npm run start:server
    else
        echo "书签工具构建失败，请检查错误信息"
        read -p "按 Enter 键继续..."
    fi
else
    echo "依赖安装失败，请检查错误信息"
    read -p "按 Enter 键继续..."
fi
