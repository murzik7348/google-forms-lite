import React from 'react';
// Компонент для посилань між сторінками сайту
import { Link } from 'react-router-dom';
// Наш кастомний хук, де лежить вся логіка заповнення форми
import { useFormFiller } from '../hooks/useFormFiller';
// Тип питання з нашого API (щоб TypeScript знав, які там є поля)
import { Question } from '../store/api/generatedApi';

export const FormFiller: React.FC = () => {
  // Витягуємо всі дані та функції з нашого хука
  const { form, isFormLoading, formError, isSubmitting, handleAnswerChange, handleSubmit } = useFormFiller();

  // Якщо дані ще їдуть з сервера — показуємо текст загрузки
  if (isFormLoading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'Roboto, Arial, sans-serif' }}>
        Завантаження форми...
      </div>
    );
  }

  // Якщо сталася помилка або такої форми не існує 
  if (formError || !form) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'Roboto, Arial, sans-serif', color: 'red' }}>
        Форму не знайдено або виникла помилка.
      </div>
    );
  }

  // Загальний стиль для текстових інпутів "під Гугл" (без рамок, лише лінія знизу)
  const materialInputStyle: React.CSSProperties = {
    width: '100%', border: 'none', borderBottom: '1px solid #dadce0', outline: 'none',
    padding: '8px 0', backgroundColor: 'transparent', transition: 'border-bottom 0.2s',
    fontSize: '14px', color: '#202124', fontFamily: 'Roboto, Arial, sans-serif'
  };

  return (
    <div style={{ backgroundColor: '#f0ebf8', minHeight: '100vh', padding: '30px 24px', fontFamily: 'Roboto, Arial, sans-serif' }}>
      {/* Контейнер по центру екрану, максимальна ширина 730px */}
      <div style={{ width: '100%', maxWidth: '730px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>

        {/* --- ВЕРХНЯ НАВІГАЦІЯ --- */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', marginBottom: '10px' }}>
          {/* Активна вкладка ПИТАННЯ (просто текст з фіолетовою лінією) */}
          <div style={{ color: '#673ab7', fontWeight: 500, borderBottom: '3px solid #673ab7', paddingBottom: '10px', fontSize: '14px', cursor: 'default' }}>
            ПИТАННЯ
          </div>
          {/* Неактивна вкладка ВІДПОВІДІ (це посилання, яке веде на сторінку статистики) */}
          <Link to={`/forms/${form.id}/responses`} style={{ textDecoration: 'none', color: '#5f6368', fontWeight: 500, paddingBottom: '10px', fontSize: '14px' }}>
            ВІДПОВІДІ
          </Link>
        </div>

        {/* --- ШАПКА ФОРМИ --- */}
        <div style={{ backgroundColor: '#fff', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 2px 0 rgba(60,64,67,0.3)', borderTop: '10px solid #673ab7' }}>
          {/* Виводимо назву форми */}
          <h1 style={{ fontSize: '32px', margin: '0 0 10px 0', color: '#202124', fontWeight: 400 }}>
            {form.title}
          </h1>
          {/* Виводимо опис форми (тільки якщо він є) */}
          {form.description && (
            <p style={{ fontSize: '14px', margin: 0, color: '#5f6368', whiteSpace: 'pre-wrap' }}>
              {form.description}
            </p>
          )}
        </div>

        {/* --- СПИСОК ПИТАНЬ --- */}
        {/* Проходимось по масиву питань і малюємо блок для кожного */}
        {form.questions.map((q: Question) => (
          <div key={q.id} style={{ backgroundColor: '#fff', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 2px 0 rgba(60,64,67,0.3)' }}>

            {/* Текст самого питання. Якщо воно обов'язкове — малюємо червону зірочку */}
            <h3 style={{ fontSize: '16px', margin: '0 0 20px 0', color: '#202124', fontWeight: 500 }}>
              {q.text} {q.required && <span style={{ color: 'red' }}>*</span>}
            </h3>

            {/* Рендеримо різні інпути залежно від ТИПУ питання */}

            {/* 1. Звичайний текст */}
            {q.type === 'TEXT' && (
              <input
                type="text"
                placeholder="Моя відповідь"
                // При вводі тексту викликаємо функцію з хука і віддаємо їй значення
                onChange={(e) => handleAnswerChange(q.id, e.target.value, q.type)}
                style={{ ...materialInputStyle, width: '50%' }}
              />
            )}

            {/* 2. Дата */}
            {q.type === 'DATE' && (
              <input
                type="date"
                onChange={(e) => handleAnswerChange(q.id, e.target.value, q.type)}
                style={{ padding: '10px', borderRadius: '4px', border: '1px solid #dadce0', outline: 'none', color: '#202124', fontFamily: 'Roboto, Arial, sans-serif' }}
              />
            )}

            {/* 3. Один варіант зі списку (Радіокнопки) */}
            {q.type === 'MULTIPLE_CHOICE' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Крутимо масив варіантів (options) */}
                {q.options?.map((opt: string, idx: number) => (
                  <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px', color: '#202124' }}>
                    <input
                      type="radio"
                      // name={q.id} обов'язково, щоб можна було вибрати лише одну кнопку з групи цього питання
                      name={q.id}
                      value={opt}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value, q.type)}
                      style={{ width: '20px', height: '20px', accentColor: '#673ab7', cursor: 'pointer' }}
                    />
                    {opt}
                  </label>
                ))}
              </div>
            )}

            {/* 4. Декілька варіантів (Чекбокси) */}
            {q.type === 'CHECKBOX' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {q.options?.map((opt: string, idx: number) => (
                  <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px', color: '#202124' }}>
                    <input
                      type="checkbox"
                      value={opt}
                      // Для чекбоксів передаємо ще 4-й параметр (чи поставив юзер галочку, чи зняв)
                      onChange={(e) => handleAnswerChange(q.id, e.target.value, q.type, e.target.checked)}
                      style={{ width: '20px', height: '20px', accentColor: '#673ab7', cursor: 'pointer' }}
                    />
                    {opt}
                  </label>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* --- ФУТЕР З КНОПКОЮ ВІДПРАВКИ --- */}
        <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '10px', marginBottom: '30px' }}>
          <button
            onClick={handleSubmit}
            // Блокуємо кнопку поки йде відправка на сервер
            disabled={isSubmitting}
            style={{
              backgroundColor: '#673ab7', color: 'white', padding: '10px 24px', border: 'none', borderRadius: '4px',
              fontSize: '14px', fontWeight: 500, cursor: isSubmitting ? 'not-allowed' : 'pointer',
              // Робимо трохи прозорою під час загрузки
              opacity: isSubmitting ? 0.7 : 1, transition: 'background-color 0.2s', fontFamily: 'Roboto, Arial, sans-serif'
            }}
          >
            {/* Текст кнопки залежить від статусу */}
            {isSubmitting ? 'Відправка...' : 'Надіслати'}
          </button>
        </div>

      </div>
    </div>
  );
};
