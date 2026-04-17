# 使用官方 Node.js 镜像
FROM m.daocloud.io/docker.io/library/node:20-alpine AS builder

# 设置工作目录
WORKDIR /app

# 安装 pnpm
RUN npm install -g pnpm@10.10.0

# 设置镜像源
RUN npm config set registry https://registry.npmmirror.com
# 复制 package.json 和 pnpm-lock.yaml
COPY package.json pnpm-lock.yaml ./


# RUN pnpm store prune
# 安装依赖
RUN pnpm install --frozen-lockfile

# 复制源代码
COPY . .


# 构建应用
RUN pnpm run build:prod

# 使用阿里云镜像源的 nginx 作为生产环境服务器
FROM m.daocloud.io/docker.io/library/nginx:alpine

# 清理 nginx 默认内容，但保留静态资源目录结构
RUN rm -rf /usr/share/nginx/html/*.html /usr/share/nginx/html/50x.html || true

# 复制构建产物到 nginx 目录
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制 nginx 配置文件
COPY nginx.conf /etc/nginx/nginx.conf

# 暴露端口
EXPOSE 80

# 启动 nginx
CMD ["nginx", "-g", "daemon off;"]








# # 安装必要的构建依赖和 Python（某些 npm 包需要）
# RUN apk add --no-cache \
#     libc6-compat \
#     python3 \
#     make \
#     g++ \
#     && ln -sf python3 /usr/bin/python




# # 设置环境变量以解决 esbuild 问题
# ENV npm_config_cache=/tmp/.npm
# ENV npm_config_target_platform=linux
# ENV npm_config_target_arch=x64


# # 设置 Node.js 内存限制和环境变量
# ENV NODE_OPTIONS="--max-old-space-size=4096"
# ENV NODE_ENV=production






