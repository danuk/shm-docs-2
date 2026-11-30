---
title: Core::Transport::Max
---

Интеграция с MAX: бот, сообщения, авторизация и webhook.

## Данные

Использует настройки профиля и бота, токен, запрос и ответ; токен является секретом.

{{< tabs >}}
{{< tab title="API" >}}

Префикс адресов — `/shm/v1`. В таблице приведены параметры запроса; для списков могут быть доступны дополнительные параметры.

| HTTP и путь | Назначение | Параметры |
|---|---|---|
| `POST /max/bot/*` | Webhook от MAX бота (с шаблоном) | `profile` (string), `update_type` (string), `timestamp` (integer), `message` (object), `callback` (object), `user` (object), `chat_id` (integer), `user_id` (integer) Часть пути `*` → `template`. |
| `POST /max/set_webhook` | Установка Webhook для MAX бота | `url` (string, обяз., min_length=1, max_length=2048), `token` (string, обяз., min_length=1, max_length=256), `secret` (string, min_length=5, max_length=256), `template_id` (string, обяз., min_length=1), `profile` (string, min_length=1), `update_types` (object) |
| `GET /max/webapp/auth` | Авторизация MAX WebApp (валидация initData) | `initData` (string, обяз., min_length=1, max_length=4096), `profile` (string, min_length=1, max_length=64) |

Звёздочка `*` обозначает изменяемую часть адреса. Условия авторизации зависят от запроса; административные операции требуют соответствующего доступа.

{{< /tab >}}
{{< tab title="Шаблоны" >}}

### Методы и данные

| Метод | Описание |
|---|---|
| `max.send(DATA, format = FORMAT)` | Отправить текст или объект сообщения. |
| `max.sendMessage(text = TEXT)` | Отправить текст в текущий чат. |
| `max.shmRegister(callback_data = DATA, error = ERROR, partner_id = ID, phone = PHONE, settings = OPTIONS)` | Зарегистрировать пользователя бота или выполнить вход. |
| `max.api(method = METHOD, url = PATH, args = QUERY, data = BODY)` | Вызвать API MAX. |

`max` доступен в шаблонах бота MAX; в обычном шаблоне он не создаётся автоматически. Отправка и регистрация имеют побочные эффекты.

### Пример

```text
{{ result = max.sendMessage(text = 'Здравствуйте!') }}
```

Некоторые объекты поддерживают [общие методы](../../common-methods/); доступность зависит от объекта.

{{< /tab >}}
{{< /tabs >}}
