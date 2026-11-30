---
title: Core::User::Passkey
---

Реализует регистрацию, хранение и проверку passkey/WebAuthn.

## Данные

Учётные данные passkey и настройки хранятся в настройках пользователя; challenge и origin проверяются при операции.

{{< tabs >}}
{{< tab title="API" >}}

Префикс адресов — `/shm/v1`. В таблице приведены параметры запроса; для списков могут быть доступны дополнительные параметры.

| HTTP и путь | Назначение | Параметры |
|---|---|---|
| `GET /user/passkey/register` | Получение параметров регистрации Passkey | Явных полей нет. |
| `POST /user/passkey/register` | Завершение регистрации Passkey | `credential_id` (string, обяз., min_length=1, max_length=512), `response` (string, обяз., min_length=1, max_length=8192) |
| `GET /user/passkey` | Список зарегистрированных Passkey | Явных полей нет. |
| `POST /user/passkey` | Переименование зарегистрированного Passkey по идентификатору | `credential_id` (string, обяз., min_length=1, max_length=512), `name` (string, обяз., min_length=1, max_length=128) |
| `DELETE /user/passkey` | Удаление зарегистрированного Passkey по идентификатору | `credential_id` (string, обяз., min_length=1, max_length=512) |
| `GET /user/auth/passkey` | Получение параметров публичной аутентификации Passkey | Явных полей нет. |
| `POST /user/auth/passkey` | Аутентификация пользователя с помощью Passkey | `credential_id` (string, обяз., min_length=1, max_length=512), `response` (string, обяз., min_length=1, max_length=8192) |

Условия авторизации зависят от запроса; административные операции требуют соответствующего доступа.

{{< /tab >}}
{{< tab title="Шаблоны" >}}

Отдельный объект для этого раздела не предусмотрен в стандартных шаблонах. Поэтому прямые методы и примеры вызова отсутствуют; связанные данные могут быть доступны через другие объекты.

Некоторые объекты поддерживают [общие методы](../../common-methods/); доступность зависит от объекта.

{{< /tab >}}
{{< /tabs >}}
