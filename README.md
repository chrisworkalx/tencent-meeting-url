docker-compose 启动


```bash
e.g. 启动 web 服务
docker-compose -f docker-compose.web.yml down && docker-compose -f docker-compose.web.yml up -d --build
```

```bash
e.g. 启动 cloudflared 服务
docker-compose -f docker-compose.cloudflared.yml down && docker-compose -f docker-compose.cloudflared.yml up -d --build
```

```bash
e.g. 启动playwrite服务服务
docker-compose down && docker-compose build && docker-compose up -d 2>&1
```


```bash
docker-compose build web
docker-compose up -d web
```

```shell
重启加构建并运行
docker-compose down && docker-compose build && docker-compose up -d && sleep 2 && docker-compose ps
```

```shell
docker-compose down && docker-compose build playwright-service && docker-compose up -d playwright-service && sleep 2 && docker-compose ps playwright-service
```