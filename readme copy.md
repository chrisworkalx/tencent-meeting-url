```shell
docker ps -a | grep tencent-doc-guide
#如果有tencent-doc-guide容器就执行
docker stop tencent-doc-guide
docker rm tencent-doc-guide
docker images | grep tencent-doc-guide
#如果有tencent-doc-guide镜像就执行
docker rmi tencent-doc-guide
#开始打包
docker build -t tencent-doc-guide .
# 构建
docker run -d --name tencent-doc-guide -p 9527:9527 --restart unless-stopped tencent-doc-guide
```


```shell 
构建镜像
docker build -t tencent-doc-guide .
```


```shell
启动 容器
docker run -d \
  --name tencent-doc-guide \
  -p 9527:9527 \
  --restart unless-stopped \
  tencent-doc-guide
```