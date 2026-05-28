#!/bin/bash
set -euo pipefail

# ====================== 配置区（可修改）======================
CONTAINER_NAME="tencent-doc-guide"
IMAGE_NAME="tencent-doc-guide"
HOST_PORT="9527"
CONTAINER_PORT="9527"
# ============================================================

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 日志函数
info() { echo -e "${YELLOW}[INFO]${NC} $1"; }
success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# 检查Docker是否安装
if ! command -v docker &> /dev/null; then
    error "Docker 未安装，请先安装 Docker 后再运行此脚本"
fi

# 检查是否在正确的目录（有Dockerfile）
if [ ! -f "Dockerfile" ]; then
    error "当前目录未找到 Dockerfile 文件，请切换到包含 Dockerfile 的目录后重试"
fi

echo "============================================="
echo "  开始部署 ${CONTAINER_NAME} 服务"
echo "============================================="

# 1. 停止并删除旧容器（如果存在）
info "检查并清理旧容器..."
if docker ps -a --format "{{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
    info "找到旧容器 ${CONTAINER_NAME}，正在停止..."
    docker stop "${CONTAINER_NAME}"
    info "正在删除旧容器..."
    docker rm "${CONTAINER_NAME}"
    success "旧容器清理完成"
else
    info "未找到旧容器，跳过清理步骤"
fi

# 2. 删除旧镜像（如果存在）
info "检查并清理旧镜像..."
if docker images --format "{{.Repository}}" | grep -q "^${IMAGE_NAME}$"; then
    info "找到旧镜像 ${IMAGE_NAME}，正在删除..."
    docker rmi "${IMAGE_NAME}"
    success "旧镜像清理完成"
else
    info "未找到旧镜像，跳过清理步骤"
fi

# 3. 构建新镜像
info "开始构建新镜像 ${IMAGE_NAME}..."
docker build -t "${IMAGE_NAME}" .
if [ $? -eq 0 ]; then
    success "镜像构建成功"
else
    error "镜像构建失败，请检查 Dockerfile 配置"
fi

# 4. 启动新容器
info "启动新容器 ${CONTAINER_NAME}..."
docker run -d \
    --name "${CONTAINER_NAME}" \
    -p "${HOST_PORT}:${CONTAINER_PORT}" \
    --restart unless-stopped \
    "${IMAGE_NAME}"

# 5. 验证容器是否启动成功
sleep 2
if docker ps --format "{{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
    success "容器 ${CONTAINER_NAME} 启动成功！"
    echo ""
    echo "============================================="
    echo "  服务访问地址：http://localhost:${HOST_PORT}"
    echo "  容器状态：运行中"
    echo "  重启策略：unless-stopped（开机自启）"
    echo "============================================="
else
    error "容器启动失败，请查看日志：docker logs ${CONTAINER_NAME}"
fi