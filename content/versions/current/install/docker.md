
---
title: "Docker"
---

> Прежде чем начать, убедитесь, что на вашем сервере запущен демон синхронизации времени (NTP)

## Описание

SHM разработан и адаптирован для работы в контейнерах (Docker).

### Плюсы:
- **Простота**. SHM очень просто запустить и крайне легко обновлять.
- **Изоляция**. Контейнеризация помогает изолировать SHM, но не заменяет настройку безопасности.
- **Надежность**. Вы можете спокойно обновлять вашу систему и библиотеки в ней. Это не затронет работу SHM, так как SHM использует свои собственные библиотеки в контейнере.
- **Совместимость**. На вашем сервере дополнительно могут быть установлены любые другие программы, что никак не помешает и не повлияет на работу SHM.
- **Кросплатформенность**. SHM работает на любой ОС семейства Linux, где установлен Docker (amd64). Так же можно собрать под Mac, включая arm64. Можно запустить Docker и в Windows.
- **Ресурсы**. Docker позволяет ограничивать потребляемые ресурсы контейнеров.
- **Переносимость**. Для переноса нужны резервные копии базы данных и тома `shm-data`.
- **Kubernetes**. SHM прекрасно работает в k8s, что позволяет использовать его в промышленных масштабах.
- **Современность**. В наши дни почти весь серверный софт запускают в контейнерах, по выше описанным причинам.

### Минусы:
- Необходимо установить Docker на ваш сервер.


### Установите базовые пакеты:
```bash
apt update
apt install curl nginx certbot python3-certbot-nginx
```

### Установите Docker

Установите Docker и Compose согласно официальной инструкции для вашей системы.

### Настройка и запуск SHM:

Создайте рабочую директорию SHM на сервере и перейдите в нее:

```bash
mkdir -p /opt/shm/ && cd /opt/shm
```

Скачайте файлы `docker-compose.yml` и `.env`

```bash
curl -sO https://raw.githubusercontent.com/danuk/shm/master/docker-compose.yml
curl -sO https://raw.githubusercontent.com/danuk/shm/master/.env
```

Перед запуском проверьте `.env`: задайте уникальные `MYSQL_PASS` и
`MYSQL_ROOT_PASS`, часовую зону `TZ`, порты `ADMIN_PORT` и `CLIENT_PORT`,
версии образов `CORE_VERSION`, `ADMIN_VERSION`, `CLIENT_VERSION` и остальные
параметры окружения. Не публикуйте файл с паролями. Часовую зону существующей
установки не меняйте без оценки последствий для данных.

Запустите SHM:
```bash
docker compose config --quiet
docker compose pull
docker compose up -d
docker compose ps
```

### SHM будет доступен по адресу:

http://АДРЕС_СЕРВЕРА:8081

Логин: admin

Пароль: admin

Смените начальный пароль сразу после входа и не открывайте MySQL в интернет.

## Web сервер и доменные имена

Чтобы открыть SHM внешнему миру установите Nginx на ваш сервер, и настройте как написано ниже.

Настройте DNS вашего домена:
```bash
admin IN A ПУБЛИЧНЫЙ_IP_ВАШЕГО_СЕРВЕРА
bill  IN A ПУБЛИЧНЫЙ_IP_ВАШЕГО_СЕРВЕРА
```

### Настройка nginx

Создайте файл `/etc/nginx/sites-available/admin.conf` на сервере:

(Замените `$DOMAIN` на ваш реальный домен)

```nginx
server {
  listen 80;
  server_name admin.$DOMAIN;

  location / {
    proxy_pass         http://127.0.0.1:8081;
    proxy_redirect     off;
    proxy_set_header   Host             $host;
    proxy_set_header   X-Real-IP        $remote_addr;
    proxy_set_header   X-Forwarded-For  $proxy_add_x_forwarded_for;
    proxy_set_header   X-Forwarded-Proto $scheme;
  }
}
```

Создайте файл `/etc/nginx/sites-available/bill.conf` на сервере:

(Замените `$DOMAIN` на ваш реальный домен)

```nginx
server {
  listen 80;
  server_name bill.$DOMAIN;

  location / {
    proxy_pass         http://127.0.0.1:8082;
    proxy_redirect     off;
    proxy_set_header   Host             $host;
    proxy_set_header   X-Real-IP        $remote_addr;
    proxy_set_header   X-Forwarded-For  $proxy_add_x_forwarded_for;
    proxy_set_header   X-Forwarded-Proto $scheme;
  }
}
```

Включите ваши сайты:
```bash
ln -s /etc/nginx/sites-available/admin.conf /etc/nginx/sites-enabled/
ln -s /etc/nginx/sites-available/bill.conf /etc/nginx/sites-enabled/
service nginx reload
```

### Добавление SSL сертификата (https)

Создайте сертификаты для ваших доменов:
```bash
certbot --nginx -d admin.$DOMAIN
certbot --nginx -d bill.$DOMAIN
```

Проверьте, что всё работает:

```https://admin.$DOMAIN```

Логин: admin

Пароль: admin

Используйте уже изменённый пароль администратора.
## Настройка SHM

В Административном интерфейсе необходимо прописать актуальные настройки.

1. Зайдите в интерфейс администратора: `https://admin.$DOMAIN`
2. Перейдите в раздел: "Настройки" -> "Конфигурация" и выполните соответствующие настройки, например:
 - В настройке `api` укажите реальный адрес, например: `https://admin.$DOMAIN`
 - В настройке `cli` укажите реальный адрес, например: `https://bill.$DOMAIN`
 - В настройке `mail` укажите ваш реальный обратный адрес `from`


