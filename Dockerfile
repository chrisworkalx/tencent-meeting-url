# 使用 Azure Microsoft 镜像（国内可访问）
FROM mcr.microsoft.com/playwright:v1.40.0-jammy

# 设置工作目录
WORKDIR /app

# 安装 Node.js（如果基础镜像没有）
RUN apt-get update && apt-get install -y \
    nodejs \
    npm \
    && rm -rf /var/lib/apt/lists/* \
    && ln -sf /usr/bin/node /usr/local/bin/node \
    && ln -sf /usr/bin/npm /usr/local/bin/npm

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

# 创建日志目录
RUN mkdir -p /app/logs

# 暴露端口
EXPOSE 3001

# 启动服务
CMD ["node", "server-playwright.js"]
