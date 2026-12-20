# CRM Backend — REST API

REST API для CRM-системы с подключением к MongoDB Atlas.

## Технологии

- Node.js
- Express.js
- TypeScript
- MongoDB Atlas
- Mongoose
- dotenv
- Postman

## Функционал

- Проверка работоспособности сервера
- Получение списка клиентов
- Добавление новых клиентов
- Автоматическая генерация MongoDB ObjectId
- Проверка имени клиента
- Постоянное хранение данных в MongoDB

## Настройка базы данных

Создайте файл .env в корневой папке проекта:

```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER/kadr_crm
```

Укажите свои данные подключения к MongoDB Atlas.
Файл .env не должен публиковаться на GitHub.

## Установка и запуск

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

Сервер доступен по адресу:

http://localhost:3000

## API-маршруты

| Метод | Маршрут | Описание |
|---|---|---|
| GET | /api/health | Проверка сервера |
| GET | /api/clients | Список клиентов |
| POST | /api/clients | Добавление клиента |

## Пример POST-запроса

```json
{
  "name": "Алия MongoDB"
}
```

## HTTP-статусы

- 200 — успешный запрос
- 201 — клиент создан
- 400 — некорректные данные
- 500 — внутренняя ошибка сервера

## Хранение данных

Клиенты хранятся в MongoDB Atlas.

База данных: kadr_crm
Коллекция: clients

Записи сохраняются после перезапуска сервера.
Постоянное хранение проверено через Postman.

## Безопасность

- Пароль хранится в файле .env.
- Файл .env исключён через .gitignore.
- Доступ к MongoDB ограничен через IP Access List.
- Авторизация пользователей REST API пока не реализована.

## Автор

Aigul Amzebekova