---
title: Core::Service
---

Каталог услуг: тариф, цена, период, категория, дочерние услуги и правила
доступности заказа. Экземпляр каталога отличается от конкретной услуги
пользователя (`Core::USObject`).

## Данные

Услуга содержит следующие поля: ключ `service_id`, `name`, `cost`,
`period`, `category`, `children` (JSON), `next`, `allow_to_order`,
`pay_always`, `no_discount`, `descr`, `pay_in_credit`, `config` (JSON),
`is_composite` и `deleted`. Поля `max_count` и `question` в структуре
помечены как неиспользуемые. `name` и `cost` обязательны в структуре.

{{< tabs >}}
{{< tab title="API" >}}

Пути имеют префикс `/shm/v1`; административные операции требуют прав.

| Метод и путь | Назначение |
|---|---|
| `GET /service?service_id=N` | Информация об услуге; `service_id` обязателен |
| `GET /service/order` | Прайс-лист для заказа |
| `GET /admin/service` | Список или поиск по `service_id`, `parent`, `category` |
| `PUT /admin/service` | Создать услугу |
| `POST /admin/service` | Изменить услугу |
| `DELETE /admin/service` | Удалить услугу по `service_id` |
| `GET /admin/service/children` | Дочерние услуги по `service_id` |
| `POST /admin/service/children` | Изменить список: `service_id`, массив `children` |

Регистрацию конкретной услуги пользователя обрабатывает `Core::USObject`,
в том числе через `PUT /service/order` и `PUT /admin/service/order`.

{{< /tab >}}
{{< tab title="Шаблоны" >}}

Объекты `service` и `services` предоставляют доступ к каталогу.

| Выражение | Назначение |
|---|---|
| `service.id(N).name` | Название услуги каталога N |
| `service.cost`, `service.period`, `service.category` | Цена, период, категория |
| `service.price_list()` | Прайс-лист с расчётами |
| `service.price_list_check_allow_to_order` | Проверка возможности заказа в текущем контексте |
| `service.items()` | Список услуг |

Без идентификатора объект может не указывать на конкретную услугу.
Подробнее: [шаблоны](../../setup/templates/).

### Дополнительные методы

| Метод | Описание |
|---|---|
| `service.set(поле = значение, ...)` |  изменяет выбранную услугу; параметр `children` этим методом не изменяется. |
| `service.price_list(service_id = ID, filter = FILTER)` |  рассчитывает записи прайс-листа со стоимостью, скидкой и бонусами. В контексте списка возвращает записи, в скалярном контексте — их количество. Оба параметра необязательны. |
| `service.reg(service_id = ID, ...)` |  заказывает услугу для пользователя; принимает параметры заказа, описанные у [`us.create`](../usobject/). |
| `service.is_ever_used` | , `service.is_currently_used` и `service.was_previously_used` проверяют, использовалась ли услуга когда-либо, используется ли сейчас или использовалась ранее и удалена. |
| `service.server` | , `service.withdraw` и `service.settings` предоставляют доступ к серверу, списанию и настройкам услуги. |

### Пример

```text
{{ service.id(5).name }}
```

Некоторые объекты поддерживают [общие методы](../../common-methods/); доступность зависит от объекта.

{{< /tab >}}
{{< /tabs >}}
