---
title: Core::Transport::Http
---

Выполняет HTTP-запросы и передаёт команды событий по HTTP.

## Данные

Использует адрес, метод, заголовки и тело запроса, а также ответ сервера.

{{< tabs >}}
{{< tab title="API" >}}

Отдельного адреса API для этого раздела нет; связанные возможности могут быть доступны через другие разделы.

{{< /tab >}}
{{< tab title="Шаблоны" >}}

### Методы и данные

| Метод | Описание |
|---|---|
| `http.get(URL, ...)` | Отправить GET-запрос. |
| `http.post(URL, ...)`, `http.put(URL, ...)` | Отправить POST- или PUT-запрос. |
| `http.delete(URL, ...)`, `http.patch(URL, ...)`, `http.options(URL, ...)` | Отправить соответствующий HTTP-запрос. |
| `http.response` | Получить последний HTTP-ответ. |

Методы принимают параметры `content`, `headers`, `content_type`, `timeout`, `verify_hostname` и `binary`. Обычно возвращаются JSON-данные или текст; `full_response = 1` возвращает `http_code`, `http_status_line`, `http_headers` и `body`. Вызовы обращаются к внешней сети.

### Пример

```text
{{ response = http.get('https://example.com/', full_response = 1) }}
{{ response.http_code }}
```

Некоторые объекты поддерживают [общие методы](../../common-methods/); доступность зависит от объекта.

{{< /tab >}}
{{< /tabs >}}
