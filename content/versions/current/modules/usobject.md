---
title: Core::USObject
---

Представляет конкретную услугу клиента и её жизненный цикл. Связана с
каталогом услуг, списанием и событиями.

## Данные

Ресурс `user_services` идентифицируется полем `user_service_id`.
`user_id` и `service_id` связывают услугу с клиентом и каталогом;
`withdraw_id` — со списанием. `created`, `expire`, `status_before`, `status`,
`next`, `parent`, `auto_bill` и JSON-поле `settings` описывают её состояние.
В выборках присутствуют виртуальные данные `service` и `description`;
`category` получается из связанной услуги. Статус отражает текущее состояние услуги.

{{< tabs >}}
{{< tab title="API" >}}

Префикс `/shm/v1`; права и допустимые поля различаются для пользователя и
администратора.

| Метод и путь | Назначение |
|---|---|
| `GET /user/service` | Услуги текущего пользователя; необязателен `user_service_id` |
| `POST /user/service` | Изменить `description` по `user_service_id` |
| `DELETE /user/service` | Удалить услугу по `user_service_id` |
| `POST /user/service/stop` | Остановить услугу по `user_service_id` |
| `POST /user/service/change` | Сменить тариф: `user_service_id`, `service_id`, необязательный `finish_active` |
| `PUT /service/order` | Заказать услугу по `service_id` |
| `GET /admin/user/service` | Выборка услуг клиентов |
| `PUT /admin/service/order` | Регистрация услуги клиенту: `user_id`, `service_id`; необязательны `months`, `cost`, `settings` |
| `POST /admin/user/service/stop`, `/activate` | Остановка и возобновление: `user_id`, `user_service_id`, необязательный `auto_bill` |
| `POST /admin/user/service/status` | Ручная смена статуса на `ACTIVE` или `BLOCK` |

Изменение статуса может запускать события; см. [события](../../setup/services/events/).

{{< /tab >}}
{{< tab title="Шаблоны" >}}

Объект `us` может быть инициализирован контекстом события или явно:
`us.id(N)`. Без контекста текущая услуга не обязательно определена.

| Выражение | Назначение |
|---|---|
| `us.id`, `us.name`, `us.created`, `us.expire`, `us.status` | Данные услуги |
| `us.settings`, `us.set_settings(foo = 1)` | Чтение и сохранение настроек |
| `us.service`, `us.withdraw`, `us.parent` | Каталог, списание и родительская услуга |
| `us.block`, `us.activate`, `us.delete` | Управление жизненным циклом |
| `us.event(EVENT_NAME)` | Повторно выполнить стандартное событие |
| `us.make_custom_event(name = NAME, title = TITLE)` | Создать пользовательское событие |
| `us.items()` | Получить список услуг |

Эти операции выполняются с правами контекста шаблона; изменение статуса
или запуск события имеет побочные эффекты.

### Операции над услугой

| Метод | Описание |
|---|---|
| `us.touch(EVENT, allow_partial_period = 0)` |  запускает обработку события услуги; без `EVENT` используется продление. |
| `us.finish(money_back = 1)` |  завершает активную услугу; `money_back` управляет возвратом. Возвращает `1` при успешном завершении, иначе `0`. |
| `us.block_force(auto_bill = VALUE)` |  / `us.block(auto_bill = VALUE)` блокирует, а `us.activate_force(auto_bill = VALUE)` / `us.activate(auto_bill = VALUE)` активирует услугу. При передаче `auto_bill` меняется настройка автопродления. |
| `us.items(where = CONDITIONS)` |  получает список услуг с условиями. |
| `us.change(service_id = ID, finish_active = 1, allow_partial_period = 0, skip_check_allow_to_order = 0)` |  меняет тариф. Не отключайте проверку доступности заказа без необходимости. |
| `us.create(service_id = ID, end_date = DATE, check_allow_to_order = 1, check_exists = VALUE, check_exists_unpaid = VALUE, check_category = VALUE)` |  заказывает услугу. Проверки зависят от параметров и контекста. |
| `us.make_custom_event(event = EVENT, name = NAME, title = TITLE, prio = N, delay = SECONDS, template_id = ID, transport = TRANSPORT, settings = OPTIONS)` |  создаёт задачу пользовательского события. Возвращается результат её создания. |
| `us.recalc(параметры = значения)` |  пересчитывает неоплаченное списание; без выбранной услуги обрабатывает список услуг. |
| `us.child_by_category(CATEGORY)` |  выбирает дочернюю услугу категории, `us.top_parent` — корневую родительскую услугу. |
| `us.gen_store_pass` |  создаёт пароль и сохраняет его в настройках услуги. |
| `us.add_period_by_money(СУММА)` |  продлевает активную услугу на период, соответствующий сумме с учётом скидки, списывает сумму с баланса и создаёт событие продления. Возвращает `1` при успехе и неопределённое значение, если продление невозможно. |

### Пример

```tt2
{{ us.id(99).name }}
{{ us.id(99).status }}
```

Некоторые объекты поддерживают [общие методы](../../common-methods/); доступность зависит от объекта.

{{< /tab >}}
{{< /tabs >}}
