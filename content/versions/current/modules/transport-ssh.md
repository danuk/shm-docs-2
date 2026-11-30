---
title: Core::Transport::Ssh
---

Выполняет команды на удалённых серверах через SSH.

## Данные

Использует адрес и идентичность сервера; сохраняет вывод, код возврата и результат выполнения.

{{< tabs >}}
{{< tab title="API" >}}

Префикс адресов — `/shm/v1`. В таблице приведены параметры запроса; для списков могут быть доступны дополнительные параметры.

| HTTP и путь | Назначение | Параметры |
|---|---|---|
| `PUT /admin/transport/ssh/test` | Создание задания проверки SSH | `host` (string, обяз., min_length=1, max_length=255), `key_id` (integer, обяз., min=1), `server_id` (integer, обяз., min=1), `template_id` (string, min_length=1), `cmd` (string, min_length=1), `event_name` (string, min_length=1), `timeout` (integer, min=1) |
| `PUT /admin/transport/ssh/init` | Создание задания инициализации SSH | `host` (string, обяз., min_length=1, max_length=255), `key_id` (integer, обяз., min=1), `server_id` (integer, обяз., min=1), `template_id` (string, min_length=1), `cmd` (string, min_length=1), `event_name` (string, min_length=1), `timeout` (integer, min=1) |

Условия авторизации зависят от запроса; административные операции требуют соответствующего доступа.

{{< /tab >}}
{{< tab title="Шаблоны" >}}

### Методы и данные

| Метод | Описание |
|---|---|
| `ssh.exec(server_id = ID, cmd = COMMAND, ...)` | Выполнить команду или шаблон на сервере. Поддерживаются `host`, `port`, `key_id`, `timeout`, `template_id`, `usi`, `stdin`, `task`, `event_name`, `pipeline_id`, `shell`, `stderr_to_stdout`, `proxy_host`. |
| `ssh.send(task)` | Выполнить команду из контекста задачи; используется транспортом событий. |
| `ssh.output(PIPELINE_ID)` | Получить вывод выполнения из журнала; без аргумента используется последний pipeline. |
| `ssh.ret_code` | Получить код возврата последней команды. |
| `ssh.is_success` | Проверить, равен ли код возврата нулю. |
| `ssh.logs(PIPELINE_ID)` | Получить журнал выполнения по идентификатору pipeline. |

Объект `ssh` доступен в шаблоне. `server_id` может задавать параметры подключения; порт по умолчанию — 22. Результат зависит от контекста вызова; проверяйте ошибки. `ret_code`, `is_success` и `output` относятся к последнему выполнению и не заменяют проверку ошибок подготовки команды. Используйте только доверенные команды и значения.

### Пример

```text
{{ ret = ssh.exec( server_id = 26, cmd = "cat /etc/os-release" ) }}
```

Некоторые объекты поддерживают [общие методы](../../common-methods/); доступность зависит от объекта.

{{< /tab >}}
{{< /tabs >}}
