// Компонент для створення лінків (посилань) та програмного переходу між сторінками
import { Link, useNavigate } from 'react-router-dom';
// Наші хуки для роботи з бекендом (отримання списку форм та видалення форми)
import { useGetFormsQuery, useDeleteFormMutation } from '../store/api/generatedApi';

export const Home = () => {
  // Викликаємо запит за формами.
  // data — самі форми, isLoading — статус загрузки, error — якщо щось зламалось, refetch — функція для повторного запиту
  const { data, isLoading, error, refetch } = useGetFormsQuery();
  // Дістаємо функцію видалення форми
  const [deleteForm] = useDeleteFormMutation();
  // Функція для перенаправлення юзера на інші сторінки
  const navigate = useNavigate();

  // Показуємо плашку загрузки, поки дані їдуть з бекенду
  if (isLoading) return <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'Roboto, sans-serif' }}>Завантаження форм...</div>;
  // Якщо бекенд ліг або інтернет пропав
  if (error) return <div style={{ padding: '40px', textAlign: 'center', color: 'red', fontFamily: 'Roboto, sans-serif' }}>Помилка завантаження :(</div>;

  return (
    <div style={{ backgroundColor: '#fff', minHeight: '100vh', fontFamily: 'Roboto, Arial, sans-serif' }}>

      {/* Шапка сайту (Header) */}
      <header style={{ display: 'flex', alignItems: 'center', padding: '12px 24px', borderBottom: '1px solid #dadce0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Логотип-іконка (просто квадратик з полосками) */}
          <div style={{ width: '40px', height: '40px', backgroundColor: '#673ab7', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '24px', fontWeight: 'bold' }}>
            ≡
          </div>
          {/* Назва сервісу */}
          <h1 style={{ fontSize: '22px', margin: 0, color: '#5f6368', fontWeight: 400 }}>Форми</h1>
        </div>
      </header>

      {/* Сірий блок зверху, де лежить "Створити форму" */}
      <div style={{ backgroundColor: '#f1f3f4', padding: '30px 24px' }}>
        {/* Обмежуємо ширину контенту до 730px і центруємо по екрану */}
        <div style={{ width: '100%', maxWidth: '730px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 500, color: '#202124', marginTop: 0, marginBottom: '20px' }}>
            Створити форму
          </h2>
          <div style={{ display: 'flex', gap: '20px' }}>

            {/* Блок з однією картокю "Порожня форма" */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '160px' }}>
              {/* Посилання, що веде на роут /forms/new */}
              <Link to="/forms/new" style={{ textDecoration: 'none' }}>
                <div
                  style={{ height: '120px', backgroundColor: '#fff', border: '1px solid #dadce0', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'border 0.2s' }}
                  // При наведенні мишки міняємо колір рамки на фіолетовий
                  onMouseOver={(e) => e.currentTarget.style.border = '1px solid #673ab7'}
                  onMouseOut={(e) => e.currentTarget.style.border = '1px solid #dadce0'}
                >
                  {/* Плюсик Гугла (зображення) */}
                  <img src="https://ssl.gstatic.com/docs/templates/thumbnails/forms-blank-googlecolors.png" alt="Blank" style={{ width: '50px', height: '50px' }} />
                </div>
              </Link>
              <span style={{ fontSize: '14px', color: '#202124', fontWeight: 500 }}>Порожня форма</span>
            </div>

          </div>
        </div>
      </div>

      {/* Білий блок з переліком раніше створених форм */}
      <div style={{ padding: '30px 24px' }}>
        {/* Таке саме обмеження ширини 730px, щоб все стояло рівно */}
        <div style={{ width: '100%', maxWidth: '730px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 500, color: '#202124', marginTop: 0, marginBottom: '20px' }}>
            Недавні форми
          </h2>

          {/* Якщо бекенд віддав пустий масив — показуємо текст */}
          {data?.forms.length === 0 ? (
            <p style={{ color: '#5f6368', fontSize: '14px' }}>У вас ще немає створених форм. Створіть першу зверху!</p>
          ) : (
            // Якщо масив не пустий — рендеримо сітку каарток. flexWrap переносить їх на 2 рядок, якщо не влазять
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
              {/* Перебираємо кожну форму і малюємо прямокутник для неї */}
              {data?.forms.map((form) => (
                <div
                  // Ключ для React (щоб оптимізувати рендер списків)
                  key={form.id}
                  style={{ width: '200px', border: '1px solid #dadce0', borderRadius: '4px', overflow: 'hidden', transition: 'all 0.2s', backgroundColor: '#fff', cursor: 'pointer' }}
                  // Якщо клікнуть просто по всій карточці — ведемо на сторінку "Відповіді"
                  onClick={() => navigate(`/forms/${form.id}/responses`)}
                  // При наведенні додаємо тінь (ефект "підняття")
                  onMouseOver={(e) => e.currentTarget.style.boxShadow = '0 1px 3px 0 rgba(60,64,67,0.3)'}
                  onMouseOut={(e) => e.currentTarget.style.boxShadow = 'none'}
                >

                  {/* Верхня фіолетова шапка картки з іконкою документа */}
                  <div style={{ height: '140px', backgroundColor: '#f0ebf8', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid #dadce0', position: 'relative' }}>
                    <span style={{ fontSize: '40px', color: '#673ab7' }}>📄</span>

                    {/* Блок з двома маленьким кнопочками (Редагувати і Видалити) у правому куті */}
                    <div style={{ position: 'absolute', top: '8px', right: '8px', display: 'flex', gap: '6px' }}>

                      {/* Кнопка РЕДАГУВАТИ */}
                      <button
                        onClick={(e) => {
                          // Зупиняємо "спливання" кліку, щоб не спрацював клік по ВСІЙ карточці (перехід у відповіді)
                          e.stopPropagation();
                          // Перенаправляємо на роут редагування
                          navigate(`/forms/${form.id}/edit`);
                        }}
                        style={{ background: '#fff', border: '1px solid #dadce0', cursor: 'pointer', fontSize: '14px', padding: '4px 6px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}
                        title="Редагувати форму"
                      >
                        ✏️
                      </button>

                      {/* Кнопка ВИДАЛИТИ */}
                      <button
                        onClick={async (e) => {
                          // Зупиняємо "спливання" кліку на рівень картки
                          e.stopPropagation();
                          // Питаємо підтвердження у юзера перед видаленням
                          if (window.confirm('Ви впевнені, що хочете видалити цю форму?')) {
                            try {
                              // Кидаємо мутацію на бекенд для видалення
                              await deleteForm({ id: form.id }).unwrap();
                              // Якщо ок — просимо RTK Query перезапитати актуальний список форм
                              refetch();
                            } catch (err) {
                              console.error('Помилка видалення:', err);
                              alert('Не вдалося видалити форму.');
                            }
                          }
                        }}
                        style={{ background: '#fff', border: '1px solid #dadce0', cursor: 'pointer', fontSize: '14px', padding: '4px 6px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}
                        title="Видалити форму"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  {/* Нижня біла частина картки (Текст і лінки) */}
                  <div style={{ padding: '15px' }}>
                    {/* Назва форми (ховається з ... якщо задовга) */}
                    <h3 style={{ fontSize: '14px', fontWeight: 500, color: '#202124', margin: '0 0 10px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={form.title}>
                      {form.title}
                    </h3>

                    {/* Блок з двома лінками */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '15px' }}>
                      {/* Лінк на сторінку "Заповнити форму" */}
                      <Link to={`/forms/${form.id}/fill`} onClick={(e) => e.stopPropagation()} style={{ fontSize: '12px', color: '#673ab7', textDecoration: 'none', fontWeight: 500, padding: '6px 10px', borderRadius: '4px', backgroundColor: '#f0ebf8' }}>
                        Заповнити
                      </Link>
                      {/* Лінк на сторінку "Відповіді" */}
                      <Link to={`/forms/${form.id}/responses`} onClick={(e) => e.stopPropagation()} style={{ fontSize: '12px', color: '#5f6368', textDecoration: 'none', fontWeight: 500 }}>
                        Відповіді
                      </Link>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};