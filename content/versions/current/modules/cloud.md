---
title: Core::Cloud
---

Клиент интеграции с SHM Cloud и прокси его запросов.

## Данные

Использует локальную конфигурацию облака и данные авторизации, а также ответы удалённого сервиса.

{{< tabs >}}
{{< tab title="API" >}}

Префикс адресов — `/shm/v1`. В таблице приведены параметры запроса; для списков могут быть доступны дополнительные параметры.

| HTTP и путь | Назначение | Параметры |
|---|---|---|
| `GET /admin/cloud/user` | Данные пользователя Cloud | Явных полей нет. |
| `PUT /admin/cloud/user` | Регистрация пользователя Cloud | `login` (string, обяз., min_length=1, max_length=128), `password` (string, обяз., min_length=1, max_length=128), `captcha_token` (string), `captcha_answer` (string), `code` (string, min_length=1, max_length=16) |
| `POST /admin/cloud/user/auth` | Авторизация в Cloud | `login` (string, обяз., min_length=1, max_length=128), `password` (string, обяз., min_length=1, max_length=128) |
| `PUT /admin/cloud/user/auth` | Сброс привязки IP пользователя Cloud | `login` (string, обяз., min_length=1, max_length=128), `password` (string, обяз., min_length=1, max_length=128) |
| `DELETE /admin/cloud/user/auth` | Удаление локальных данных авторизации Cloud | Явных полей нет. |
| `GET /admin/cloud/paysystems` | Платёжные системы Cloud | Явных полей нет. |
| `GET /admin/cloud/proxy/*` | Проксирование запроса к Cloud | Явных полей нет. Часть пути `*` → `uri`. |
| `POST /admin/cloud/proxy/*` | Проксирование запроса к Cloud | Явных полей нет. Часть пути `*` → `uri`. |
| `PUT /admin/cloud/proxy/*` | Проксирование запроса к Cloud | Явных полей нет. Часть пути `*` → `uri`. |
| `DELETE /admin/cloud/proxy/*` | Проксирование запроса к Cloud | Явных полей нет. Часть пути `*` → `uri`. |

Звёздочка `*` обозначает изменяемую часть адреса. Условия авторизации зависят от запроса; административные операции требуют соответствующего доступа.

{{< /tab >}}
{{< tab title="Шаблоны" >}}

Отдельный объект для этого раздела не предусмотрен в стандартных шаблонах. Поэтому прямые методы и примеры вызова отсутствуют; связанные данные могут быть доступны через другие объекты.

Некоторые объекты поддерживают [общие методы](../../common-methods/); доступность зависит от объекта.

{{< /tab >}}
{{< /tabs >}}
