// Імпортуємо головну бібліотеку React
import React from 'react';
// Імпортуємо інструмент для рендеру сторінки (DOM)
import ReactDOM from 'react-dom/client';
// Імпортуємо Провайдер, щоб роздати Redux всім компонентам
import { Provider } from 'react-redux';
// Імпортуємо наш налаштований стор (сховище даних)
import { store } from './store/store';
// Імпортуємо найголовніший компонент нашого додатку
import App from './App.tsx';
// Підключаємо глобальні стилі
import './index.css';

// Знаходимо дів з id "root" в HTML і малюємо туди наш React
ReactDOM.createRoot(document.getElementById('root')!).render(
  // StrictMode допомагає знайти потенційні проблеми (рендерить двічі в dev-режимі)
  <React.StrictMode>
    {/* Огортаємо додаток Провайдером, щоб Redux був доступний скрізь */}
    <Provider store={store}>
      {/* Сам наш додаток зі всіма сторінками */}
      <App />
    </Provider>
  </React.StrictMode>,
);