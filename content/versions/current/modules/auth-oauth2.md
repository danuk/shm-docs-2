---
title: Core::Auth::OAuth2
---

Реализует общий поток входа и привязки аккаунтов OAuth2/OIDC.

## Данные

Использует конфигурацию провайдера, state, nonce, PKCE, токены и нормализованные claims; это не отдельная SQL-модель.

{{< tabs >}}
{{< tab title="API" >}}

Префикс адресов — `/shm/v1`. В таблице приведены параметры запроса; для списков могут быть доступны дополнительные параметры.

| HTTP и путь | Назначение | Параметры |
|---|---|---|
| `GET /oauth2/init/*` | Инициализация OAuth2-входа/привязки (Google/Yandex/VK/GitHub): state, nonce, PKCE | `redirect_uri` (string), `return_url` (string), `bind_to_profile` (boolean), `bind_only_if_new` (boolean), `session_id` (string), `ttl` (integer, min=1) Часть пути `*` → `provider`. |
| `GET /oauth2/start/*` | Старт OAuth2-входа/привязки с HTTP redirect на провайдера | `redirect_uri` (string), `return_url` (string), `bind_to_profile` (boolean), `bind_only_if_new` (boolean), `session_id` (string), `ttl` (integer, min=1) Часть пути `*` → `provider`. |
| `GET /oauth2/callback/*` | Callback endpoint для OAuth2-входа/привязки (Google/Yandex/VK/GitHub) | `bind_to_profile` (boolean), `bind_only_if_new` (boolean), `session_id` (string), `code` (string), `redirect_uri` (string), `return_url` (string), `code_verifier` (string), `state` (string), `expected_state` (string) Часть пути `*` → `provider`. |

Звёздочка `*` обозначает изменяемую часть адреса. Условия авторизации зависят от запроса; административные операции требуют соответствующего доступа.

{{< /tab >}}
{{< tab title="Шаблоны" >}}

Отдельный объект для этого раздела не предусмотрен в стандартных шаблонах. Поэтому прямые методы и примеры вызова отсутствуют; связанные данные могут быть доступны через другие объекты.

Некоторые объекты поддерживают [общие методы](../../common-methods/); доступность зависит от объекта.

{{< /tab >}}
{{< /tabs >}}
