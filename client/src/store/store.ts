// Функція яка створює глобальне сховище стану всього додатку
import { configureStore } from '@reduxjs/toolkit';
// Наше API (генерує запити на бекенд)
import { baseApi } from './api/baseApi';

// Створюємо та експортуємо сам store (сховище)
export const store = configureStore({
  // Редюсери — це функції, які кажуть ЯК змінювати стан
  reducer: {
    // Підключаємо редюсер нашого API (щоб зберігати кеш запитів)
    // [baseApi.reducerPath] це просто строка 'api' (з файлу baseApi)
    [baseApi.reducerPath]: baseApi.reducer,
  },
  // Мідлвари — це прошарки між дією (action) і редюсером
  middleware: (getDefaultMiddleware) =>
    // Додаємо мідлвар нашого API до стандартних мідлварів Redux
    // Вона керує кешуванням, Інвалідацією та підписками на запити
    getDefaultMiddleware().concat(baseApi.middleware),
});

// Витягуємо тип всього нашого глобального стану для TypeScript
export type RootState = ReturnType<typeof store.getState>;
// Витягуємо тип функції dispatch (щоб правильно викликати дії з типізацією)
export type AppDispatch = typeof store.dispatch;
