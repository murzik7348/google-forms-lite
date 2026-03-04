// Наш кастомний хук, який тягне форму і відповіді з сервера
import { useFormResponses } from '../hooks/useFormResponses';
// Типи з API для TypeScript
import { Response, Answer, Question } from '../store/api/generatedApi';
// Компонент-посилання
import { Link } from 'react-router-dom';
// Компоненти з бібліотеки Recharts для малювання кругових діаграм
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Набір фірмових кольорів Google для наших графіків
const COLORS = ['#4285F4', '#DB4437', '#F4B400', '#0F9D58', '#AB47BC', '#00ACC1', '#FF7043', '#9E9D24'];

// --- ФУНКЦІЯ-ХЕЛПЕР ДЛЯ ПІДРАХУНКУ СТАТИСТИКИ ---
// Приймає 1 питання і всі відповіді юзерів. Повертає масив для графіка (напр. [{name: 'Так', value: 10}])
const getChoiceData = (question: Question, responses: Response[]) => {
  // Об'єкт-словник, де будемо зберігати кількість виборів (ключ: варіант, значення: кількість)
  const counts: Record<string, number> = {};

  // Проходимось по всіх анкетах, які заповнили люди
  responses.forEach((resp) => {
    // Шукаємо в анкеті відповідь саме на ЦЕ поточне питання (за його ID)
    const answer = resp.answers.find((a) => a.questionId === question.id);

    // Якщо людина відповіла на це питання
    if (answer && answer.value) {
      // Перебираємо її відповіді (може бути кілька, якщо це чекбокси)
      answer.value.forEach((val) => {
        if (!val) return;
        // Збільшуємо лічильник для цього варіанту на 1 (або записуємо 1, якщо його ще не було)
        counts[val] = (counts[val] || 0) + 1;
      });
    }
  });

  // Recharts вимагає формат масиву об'єктів. Тому перетворюємо словник у масив
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
};

export const FormResponses = () => {
  // Витягуємо дані з нашого хука
  const { form, isLoading, error } = useFormResponses();

  // Статуси загрузки та помилок
  if (isLoading) return <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'Roboto, sans-serif' }}>Завантаження відповідей...</div>;
  if (error || !form) return <div style={{ padding: '40px', textAlign: 'center', color: 'red', fontFamily: 'Roboto, sans-serif' }}>Помилка завантаження :(</div>;

  return (
    <div style={{ backgroundColor: '#f0ebf8', minHeight: '100vh', padding: '30px 24px', fontFamily: 'Roboto, Arial, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: '730px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>

        {/* --- ВЕРХНЯ НАВІГАЦІЯ --- */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', marginBottom: '10px' }}>
          {/* Неактивна вкладка ПИТАННЯ (перекидає нас на сторінку заповнення) */}
          <Link to={`/forms/${form.id}/fill`} style={{ textDecoration: 'none', color: '#5f6368', fontWeight: 500, paddingBottom: '10px', fontSize: '14px' }}>
            ПИТАННЯ
          </Link>
          {/* Активна вкладка ВІДПОВІДІ (з фіолетовою підкресленою лінією) */}
          <div style={{ color: '#673ab7', fontWeight: 500, borderBottom: '3px solid #673ab7', paddingBottom: '10px', fontSize: '14px', cursor: 'default' }}>
            ВІДПОВІДІ
          </div>
        </div>

        {/* --- КАРТКА ЗАГАЛЬНОЇ СТАТИСТИКИ ЗВЕРХУ --- */}
        <div style={{ backgroundColor: '#fff', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 2px 0 rgba(60,64,67,0.3)', borderTop: '10px solid #673ab7' }}>
          <h1 style={{ fontSize: '28px', margin: '0 0 5px 0', color: '#202124', fontWeight: 400 }}>
            {/* Виводимо загальну кількість людей, які заповнили форму */}
            {form.responses?.length || 0} відповіді
          </h1>
          <h2 style={{ fontSize: '14px', color: '#5f6368', margin: 0, fontWeight: 400 }}>
            на форму «{form.title}»
          </h2>
        </div>

        {/* Якщо відповідей ще немає взагалі — показуємо заглушку */}
        {!form.responses || form.responses.length === 0 ? (
          <div style={{ backgroundColor: '#fff', borderRadius: '8px', padding: '40px 24px', textAlign: 'center', color: '#5f6368', boxShadow: '0 1px 2px 0 rgba(60,64,67,0.3)' }}>
            Ще немає жодної відповіді. Заповніть форму самі або відправте посилання комусь!
          </div>
        ) : (
          /* Якщо відповіді є — крутимо масив НАШИХ ПИТАНЬ (щоб вивести статистику по кожному) */
          form.questions.map((q) => {
            // Перевіряємо чи це питання з вибором варіантів (бо тільки для них ми малюємо графік)
            const isChoiceParams = q.type === 'MULTIPLE_CHOICE' || q.type === 'CHECKBOX';
            // Якщо так — рахуємо для нього статистику через наш хелпер
            const chartData = isChoiceParams ? getChoiceData(q, form.responses!) : [];
            // Перевіряємо чи є хоч якісь дані для графіка (бо юзери могли пропустити це питання)
            const hasData = chartData.length > 0;

            return (
              <div key={q.id} style={{ backgroundColor: '#fff', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 2px 0 rgba(60,64,67,0.3)' }}>
                {/* Текст самого запитання */}
                <h3 style={{ fontSize: '16px', margin: '0 0 15px 0', color: '#202124', fontWeight: 400 }}>
                  {q.text}
                </h3>

                {/* РЕНДЕР: Якщо це питання з вибором — малюємо Графік */}
                {isChoiceParams ? (
                  hasData ? (
                    // Малюємо PieChart від бібліотеки Recharts
                    <div style={{ width: '100%', height: 300 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          {/* Сам "бублик" графіка */}
                          <Pie
                            data={chartData}
                            cx="50%" cy="50%" // центруємо
                            innerRadius={60} outerRadius={100} // робимо дирку всередині як у бублика
                            fill="#8884d8" paddingAngle={2} // відступи між секторами
                            dataKey="value" nameKey="name" // ключі з нашого об'єкта chartData
                            label={({ name, percent }) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`} // Текст біля сектора
                          >
                            {/* Розфарбовуємо сектори фірмовими кольорами (по колу) */}
                            {chartData.map((_entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip /> {/* Випливаюча підказка при наведенні */}
                          <Legend verticalAlign="bottom" height={36} /> {/* Легенда з кольорами внизу */}
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div style={{ color: '#5f6368', fontSize: '14px', fontStyle: 'italic' }}>Немає відповідей для побудови графіка</div>
                  )
                ) : (
                  /* РЕНДЕР: Якщо це звичайний Текст або Дата — виводимо відповіді просто списком */
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {form.responses!.map((response: Response, idx: number) => {
                      // Шукаємо в анкеті юзера відповідь саме на це питання
                      const answer = response.answers.find((a: Answer) => a.questionId === q.id);

                      // Якщо юзер пропустив питання — нічого не рендеримо
                      if (!answer || answer.value.length === 0 || !answer.value[0]) return null;

                      // Виводимо текст відповіді в сірому прямокутнику
                      return (
                        <div key={idx} style={{ backgroundColor: '#f1f3f4', padding: '10px 15px', borderRadius: '4px', fontSize: '14px', color: '#202124' }}>
                          {answer.value.join(', ')}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}

      </div>
    </div>
  );
};