---
title: Core::Transport::Telegram
---

Интеграция с Telegram: бот, сообщения, профили, webhook и авторизация.

## Данные

Оперирует настройками бота, профилем, токеном, chat ID, входящими сообщениями и ответами; токен является секретом.

{{< tabs >}}
{{< tab title="API" >}}

Префикс адресов — `/shm/v1`. В таблице приведены параметры запроса; для списков могут быть доступны дополнительные параметры.

| HTTP и путь | Назначение | Параметры |
|---|---|---|
| `GET /telegram/user` | Получение настроек пользователя для Telegram бота | Явных полей нет. |
| `POST /telegram/user` | Изменение настроек пользователя для Telegram бота | Явных полей нет. |
| `DELETE /telegram/user` | Удаление Telegram аккаунта пользователя | Явных полей нет. |
| `POST /telegram/bot` | Обработка данных Telegram | `tg_profile` (string), `update_id` (integer, min=1), `message` (object), `edited_message` (object), `channel_post` (object), `edited_channel_post` (object), `business_connection` (object), `business_message` (object), `edited_business_message` (object), `deleted_business_messages` (object), `guest_message` (object), `message_reaction` (object), `message_reaction_count` (object), `inline_query` (object), `chosen_inline_result` (object), `callback_query` (object), `shipping_query` (object), `pre_checkout_query` (object), `purchased_paid_media` (object), `poll` (object), `poll_answer` (object), `my_chat_member` (object), `chat_member` (object), `chat_join_request` (object), `chat_boost` (object), `removed_chat_boost` (object), `managed_bot` (object) |
| `POST /telegram/bot/*` | Приём данных от Telegram | `tg_profile` (string), `update_id` (integer, min=1), `message` (object), `edited_message` (object), `channel_post` (object), `edited_channel_post` (object), `business_connection` (object), `business_message` (object), `edited_business_message` (object), `deleted_business_messages` (object), `guest_message` (object), `message_reaction` (object), `message_reaction_count` (object), `inline_query` (object), `chosen_inline_result` (object), `callback_query` (object), `shipping_query` (object), `pre_checkout_query` (object), `purchased_paid_media` (object), `poll` (object), `poll_answer` (object), `my_chat_member` (object), `chat_member` (object), `chat_join_request` (object), `chat_boost` (object), `removed_chat_boost` (object), `managed_bot` (object) Часть пути `*` → `template`. |
| `POST /telegram/set_webhook` | Установка Webhook в Telegram бота | `url` (string, обяз., min_length=1, max_length=2048), `token` (string, обяз., min_length=1, max_length=128), `secret` (string, обяз., min_length=1, max_length=128), `template_id` (string, обяз., min_length=1), `tg_profile` (string, обяз., min_length=1), `allowed_updates` (array) |
| `POST /telegram/delete_webhook` | Удаление Webhook в Telegram бота | `token` (string, обяз., min_length=1, max_length=128) |
| `GET /telegram/webapp/auth` | Авторизация Telegram | `initData` (string, обяз., min_length=1, max_length=4096), `profile` (string, обяз., min_length=1, max_length=32) |
| `POST /telegram/web/auth` | Авторизация через Telegram Login (OIDC id_token или legacy Widget) | `profile` (string), `register_if_not_exists` (boolean), `bind_to_profile` (boolean), `bind_only_if_new` (boolean), `session_id` (string, min=1), `code` (string), `redirect_uri` (string), `code_verifier` (string), `client_id` (string), `client_secret` (string), `state` (string), `expected_state` (string), `id_token` (string), `nonce` (string), `id` (string), `first_name` (string), `last_name` (string), `username` (string), `photo_url` (string), `auth_date` (string), `hash` (string), `query` (string) |
| `GET /telegram/web/auth/init` | Инициализация Telegram Login OIDC (state, nonce, PKCE) | `profile` (string), `redirect_uri` (string), `return_url` (string), `scope` (string), `register_if_not_exists` (boolean), `bind_to_profile` (boolean), `bind_only_if_new` (boolean), `session_id` (string, min=1), `ttl` (integer, min=1) |
| `GET /telegram/web/auth/start` | Старт Telegram Login OIDC с HTTP redirect на Telegram OAuth | `profile` (string), `redirect_uri` (string), `return_url` (string), `scope` (string), `register_if_not_exists` (boolean), `bind_to_profile` (boolean), `bind_only_if_new` (boolean), `session_id` (string, min=1), `ttl` (integer, min=1) |
| `GET /telegram/web/callback` | Callback endpoint для Telegram Login (OIDC code flow) | `profile` (string), `register_if_not_exists` (boolean), `bind_to_profile` (boolean), `bind_only_if_new` (boolean), `session_id` (string, min=1), `code` (string), `redirect_uri` (string), `return_url` (string), `code_verifier` (string), `state` (string), `expected_state` (string), `client_id` (string), `client_secret` (string), `id_token` (string), `nonce` (string) |

Звёздочка `*` обозначает изменяемую часть адреса. Условия авторизации зависят от запроса; административные операции требуют соответствующего доступа.

{{< /tab >}}
{{< tab title="Шаблоны" >}}

### Методы и данные

| Метод | Описание |
|---|---|
| `telegram.bot(TEMPLATE, CMD, ARGS)` | Вызвать команду бота. |
| `telegram.response_from_cache(cleanup = 0)` | Получить сохранённый ответ; `cleanup = 1` удаляет его из кеша. |
| `telegram.send(DATA, parse_mode = MODE)` | Отправить сообщение через настроенные профили. |
| `telegram.tg_api(METHOD = OPTIONS)`, `telegram.api(METHOD = OPTIONS)` | Вызвать метод Telegram с параметрами. |
| `telegram.shmRegister(callback_data = DATA, error = ERROR, partner_id = ID, settings = OPTIONS)` | Выполнить регистрацию или вход пользователя бота. |
| `telegram.shmServiceOrder(service_id = ID, ...)` | Заказать услугу и выбрать дальнейшее действие по результату. |

Объект `telegram` доступен в шаблоне; конкретные команды и контекст описаны в [разделе Telegram](../../setup/templates/telegram_bot/). Контекст бота может дополнительно предоставлять объект `tg`; в обычных шаблонах используйте `telegram`.

### Пример

```text
{{ result = telegram.send('Здравствуйте!') }}
```

Некоторые объекты поддерживают [общие методы](../../common-methods/); доступность зависит от объекта.

{{< /tab >}}
{{< /tabs >}}
