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