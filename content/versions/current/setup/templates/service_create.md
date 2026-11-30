---
title: "Создание услуг пользователей"
weight: 10
toc_hide: true
hide_summary: true
---

## Создание услуг

```go
{{ toJson(shmServiceOrder = {
    service_id = N              # Идентификатор услуги
    end_date = ''               # Принудительно установить дату окончания услуги
    check_allow_to_order = 1    # Проверка разрешения на регистрацию
    check_exists = 0            # Проверка существовании услуги
    check_exists_unpaid = 0     # Проверка существования неоплаченной услуги
    check_category = 'test-%'   # Проверка существования услуги по категории
    callback_data = ''          # Имя функции при успехе
    cb_not_enough_money = ''    # Имя функции при нехватке средств
    msg_error = ''              # Сообщение об ошибке
})
}}
```



