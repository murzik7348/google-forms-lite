// Функція для створення нашого API (щоб ходити на бекенд)
import { createApi } from '@reduxjs/toolkit/query/react';
// Функція, яка вміє робити саме GraphQL запити, а не звичайні REST
import { graphqlRequestBaseQuery } from '@rtk-query/graphql-request-base-query';

// Створюємо "скелет" нашого API (точки доступу)
export const baseApi = createApi({
    // Ім'я під яким це API буде жити в Redux (в store)
    reducerPath: 'api',
    // Основний запитувач — куди саме ми будемо стукатися
    baseQuery: graphqlRequestBaseQuery({
        // Адреса нашого GraphQL сервера (бекенда)
        url: 'http://localhost:4000',
    }),
    // Тут будуть жити конкретні запити (getForms, createForm), але ми їх згенеруємо автоматично
    endpoints: () => ({}),
});

// Додаємо цей рядок (експортуємо api як синонім baseApi)
// Це потрібно, бо генератор коду шукає змінну саме з іменем 'api'
export const api = baseApi;
