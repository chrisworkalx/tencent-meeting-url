# 使用 Azure Microsoft 镜像（国内可访问）
FROM mcr.microsoft.com/playwright:v1.60.0-jammy

# 设置工作目录
WORKDIR /app

# 基础镜像已包含 Node.js，无需额外安装

# 设置环境变量
ENV NODE_ENV=production
ENV PORT=3001
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm ci

# 复制应用代码
COPY server-playwright.js ./

# 复制前端静态文件
COPY dist/ ./dist/

# 创建日志目录
RUN mkdir -p /app/logs

# 暴露端口
EXPOSE 3001

# 启动服务
CMD ["node", "server-playwright.js"]
