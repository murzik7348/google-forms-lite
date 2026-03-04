// Імпортуємо інструменти для навігації між сторінками
import { BrowserRouter, Routes, Route } from 'react-router-dom';
// Імпортуємо сторінку зі списком всіх форм
import { Home } from './pages/Home';
// Імпортуємо сторінку створення та редагування форми
import { FormBuilder } from './pages/FormBuilder';
// Імпортуємо сторінку, де інші люди заповнюють форму
import { FormFiller } from './pages/FormFiller';
// Імпортуємо сторінку для перегляду відповідей та графіків
import { FormResponses } from './pages/FormResponses';

function App() {
  return (
    // Огортаємо роутером, щоб працювала зміна URL
    <BrowserRouter>
      {/* Сховище для всіх наших шляхів */}
      <Routes>
        {/* Головна сторінка. Показується коли просто / */}
        <Route path="/" element={<Home />} />
        {/* Шлях для створення нової порожньої форми */}
        <Route path="/forms/new" element={<FormBuilder />} />
        {/* Шлях для редагування вже існуючої форми. :id — це змінна */}
        <Route path="/forms/:id/edit" element={<FormBuilder />} />
        {/* Шлях за яким користувачі заповнюють форму */}
        <Route path="/forms/:id/fill" element={<FormFiller />} />
        {/* Шлях де творець форми дивиться статистику і відповіді */}
        <Route path="/forms/:id/responses" element={<FormResponses />} />
      </Routes>
    </BrowserRouter>
  );
}

// Експортуємо наш App, щоб використати його в main.tsx
export default App;