// Імпортуємо компоненти бібліотеки для Drag and Drop (зміни порядку)
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
// Наш кастомний хук, де живе вся логіка форми, та типи
import { useFormBuilder, QuestionType } from '../hooks/useFormBuilder';

export const FormBuilder = () => {
  // Витягуємо всі функції і відра зі стейтами, які повернув наш хук
  const {
    isEditMode, isFormLoading, // прапорці режимів і загрузки
    title, setTitle, // назва
    description, setDescription, // опис
    questions, isLoading, // масив питань і статус кнопки збереження
    addQuestion, updateQuestion, removeQuestion, // функції додавання, оновлення, видалення питань
    reorderQuestions, // функція Drag & Drop
    addOption, updateOption, removeOption, // функції роботи з варіантами в питаннях
    handleSave // головна кнопка збереження
  } = useFormBuilder();

  // Якщо ми зайшли редагувати форму, і дані ще не приїхали від бекенда — показуємо заглушку
  if (isFormLoading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'Roboto, sans-serif', color: '#5f6368' }}>
        Завантаження форми...
      </div>
    );
  }

  // Загальний стиль для всіх текстових інпутів "під Гугл Форми" (без рамок, тільки риска знизу)
  const materialInputStyle = {
    width: '100%', border: 'none', borderBottom: '1px solid #e0e0e0', outline: 'none',
    padding: '8px 0', backgroundColor: 'transparent', transition: 'border-bottom 0.2s'
  };

  // Функція, яка спрацьовує коли юзер ВІДПУСКАЄ питання, яке перетягував
  const handleDragEnd = (result: DropResult) => {
    // Якщо кинули поза зоною Drag-n-Drop — нічого не робимо
    if (!result.destination) return;
    // Якщо кинули туди ж, звідки взяли — нічого не міняємо
    if (result.destination.index === result.source.index) return;
    // Викликаємо функцію з хука, передаємо старий і новий індекси
    reorderQuestions(result.source.index, result.destination.index);
  };

  return (
    <div style={{ backgroundColor: '#f0ebf8', minHeight: '100vh', padding: '30px 20px', fontFamily: 'Roboto, sans-serif' }}>
      <div style={{ maxWidth: '770px', margin: '0 auto', display: 'flex', alignItems: 'flex-start', gap: '15px' }}>

        {/* --- ГОЛОВНА ЛІВА КОЛОНКА З ФОРМОЮ --- */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>

          {/* КАПЕЛЮХ ФОРМИ (Назва та опис) */}
          <div style={{ backgroundColor: '#fff', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 2px 0 rgba(60,64,67,0.3)', borderTop: '8px solid #4CAF50' }}>
            {/* Інпут для заголовку (керований, викличе setTitle) */}
            <input type="text" placeholder="Нова форма" value={title} onChange={(e) => setTitle(e.target.value)} style={{ ...materialInputStyle, fontSize: '32px', marginBottom: '10px' }} />
            {/* Інпут для опису */}
            <input type="text" placeholder="Опис форми" value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...materialInputStyle, fontSize: '14px', color: '#5f6368' }} />
          </div>

          {/* КОНТЕКСТ ДЛЯ DRAG AND DROP */}
          <DragDropContext onDragEnd={handleDragEnd}>
            {/* Зона, КУДИ можна кидати (Список всіх питань) */}
            <Droppable droppableId="questions">
              {(droppableProvided) => (
                <div
                  // Жорстка вимога бібліотеки — прив'язати реф
                  ref={droppableProvided.innerRef}
                  // Передаємо потрібні обробники подій від бібліотеки
                  {...droppableProvided.droppableProps}
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
                >

                  {/* Перебираємо і рендеримо масив наших питань */}
                  {questions.map((q, index) => (
                    // Драгабельна зона — ТЕ, ЩО ми можемо тягнути (одна картка питання)
                    <Draggable key={q.id} draggableId={q.id} index={index}>
                      {(draggableProvided, snapshot) => (
                        <div
                          // Вказуємо реф на сам елемент картки
                          ref={draggableProvided.innerRef}
                          {...draggableProvided.draggableProps}
                          style={{
                            backgroundColor: '#fff',
                            borderRadius: '8px',
                            padding: '24px',
                            // Якщо тягнемо (isDragging) — робимо велику тінь щоб підняти візуально
                            boxShadow: snapshot.isDragging ? '0 8px 16px 0 rgba(60,64,67,0.3)' : '0 1px 2px 0 rgba(60,64,67,0.3)',
                            position: 'relative',
                            transition: 'box-shadow 0.2s',
                            ...draggableProvided.draggableProps.style,
                          }}
                        >
                          {/* ІКОНКА-РУЧКА ЗА ЯКУ ТРЕБА ТЯГНУТИ (⋮⋮) */}
                          <div
                            // Передаємо пропси ручки сюди, тобто тягнути можна тільки за ці крапочки
                            {...draggableProvided.dragHandleProps}
                            style={{
                              display: 'flex', justifyContent: 'center', marginBottom: '16px', cursor: 'grab',
                              color: '#bdbdbd', fontSize: '16px', letterSpacing: '2px', userSelect: 'none',
                            }}
                            title="Перетягнути для зміни порядку"
                          >
                            ⋮⋮
                          </div>

                          {/* Рядок: ТЕКСТ ПИТАННЯ + ВИБІР ТИПУ ПИТАННЯ */}
                          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
                            {/* Інпут назви питання */}
                            <input type="text" placeholder="Питання" value={q.text} onChange={(e) => updateQuestion(q.id, 'text', e.target.value)} style={{ ...materialInputStyle, fontSize: '16px', flex: 1, backgroundColor: '#f8f9fa', padding: '15px', borderBottom: '1px solid #80868b' }} />
                            {/* Випадаючий список типів питання (текст, дата, вибір тощо) */}
                            <select value={q.type} onChange={(e) => updateQuestion(q.id, 'type', e.target.value as QuestionType)} style={{ padding: '8px 12px', border: '1px solid #dadce0', borderRadius: '4px', height: '48px', outline: 'none' }}>
                              <option value="TEXT">Текст (коротка відповідь)</option>
                              <option value="MULTIPLE_CHOICE">Один зі списку</option>
                              <option value="CHECKBOX">Кілька зі списку</option>
                              <option value="DATE">Дата</option>
                            </select>
                          </div>

                          {/* Якщо тип питання передбачає набирання варіантів (радіо або чекбокс) */}
                          {(q.type === 'MULTIPLE_CHOICE' || q.type === 'CHECKBOX') && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>

                              {/* Рендеримо вже існуючі варіанти відповіді */}
                              {q.options.map((opt, optIndex) => (
                                <div key={optIndex} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  {/* Іконка кружка або квадратика для краси */}
                                  <span style={{ color: '#dadce0', fontSize: '20px' }}>{q.type === 'MULTIPLE_CHOICE' ? '○' : '□'}</span>
                                  {/* Сам інпут тексту варіанту */}
                                  <input type="text" value={opt} onChange={(e) => updateOption(q.id, optIndex, e.target.value)} style={{ ...materialInputStyle, flex: 1 }} />
                                  {/* Кнопка видалення конкретного ВАРІАНТУ */}
                                  <button onClick={() => removeOption(q.id, optIndex)} style={{ background: 'none', border: 'none', color: '#5f6368', cursor: 'pointer', fontSize: '16px' }}>✕</button>
                                </div>
                              ))}

                              {/* Кнопка додавання нового порожнього варіанту */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '5px' }}>
                                <span style={{ color: '#dadce0', fontSize: '20px' }}>{q.type === 'MULTIPLE_CHOICE' ? '○' : '□'}</span>
                                <button onClick={() => addOption(q.id)} style={{ background: 'none', border: 'none', color: '#1a73e8', cursor: 'pointer', padding: '8px 0', fontSize: '14px' }}>Додати варіант</button>
                              </div>

                            </div>
                          )}

                          {/* ФУТЕР КАРТКИ (Обов'язкове питання + Видалити питання) */}
                          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '20px', paddingTop: '15px', borderTop: '1px solid #ebebeb', gap: '20px' }}>
                            {/* Чекбокс, змальований як iOS-світч */}
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: '#202124', fontWeight: 500 }}>
                              <span style={{ color: '#5f6368' }}>Обов'язкове</span>
                              <div style={{ position: 'relative', width: '34px', height: '14px', backgroundColor: q.required ? '#a183d5' : '#b9b9b9', borderRadius: '7px', transition: 'background-color 0.2s', display: 'flex', alignItems: 'center' }}>
                                <div style={{ position: 'absolute', width: '20px', height: '20px', backgroundColor: q.required ? '#673ab7' : '#fff', borderRadius: '50%', boxShadow: '0 1px 3px rgba(0,0,0,0.4)', transition: 'left 0.2s, background-color 0.2s', left: q.required ? '16px' : '-2px' }}>
                                  {/* Реальний інпут, але він сховний прозорістю (opacity 0) */}
                                  <input
                                    type="checkbox"
                                    checked={q.required}
                                    onChange={(e) => updateQuestion(q.id, 'required', e.target.checked)}
                                    style={{ opacity: 0, width: '100%', height: '100%', cursor: 'pointer', position: 'absolute', top: 0, left: 0, margin: 0 }}
                                  />
                                </div>
                              </div>
                            </label>
                            {/* Просто сіра розмежувальна лінія */}
                            <div style={{ width: '1px', height: '32px', backgroundColor: '#ebebeb' }}></div>
                            {/* Кнопка видалення всього ПИТАННЯ */}
                            <button onClick={() => removeQuestion(q.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: '#5f6368' }}>🗑️</button>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}

                  {/* Заглушка, яка тримає місце для картки, поки ми її перетягуємо */}
                  {droppableProvided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>

        {/* --- ПРАВЕ ПЛАВАЮЧЕ МЕНЮ --- */}
        <div style={{ position: 'sticky', top: '30px', backgroundColor: '#fff', borderRadius: '8px', padding: '10px 5px', display: 'flex', flexDirection: 'column', gap: '15px', boxShadow: '0 1px 2px 0 rgba(60,64,67,0.3)', alignItems: 'center' }}>

          {/* Кнопка "Додати запитання" */}
          <button onClick={addQuestion} style={{ width: '36px', height: '36px', borderRadius: '50%', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '24px', color: '#5f6368', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>⊕</button>

          <hr style={{ width: '20px', border: 'none', borderTop: '1px solid #dadce0', margin: '0' }} />

          {/* Головна кнопка "ЗБЕРЕГТИ" (створить або оновить форму) */}
          <button
            onClick={handleSave}
            // Гасимо кнопку, поки йдуть запити
            disabled={isLoading}
            // Підказка змінюється залежно від режиму
            title={isEditMode ? 'Зберегти зміни' : 'Створити форму'}
            style={{ width: '36px', height: '36px', borderRadius: '50%', border: 'none', backgroundColor: '#673ab7', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {/* Текст кнопки теж змінюється від статусу */}
            {isLoading ? '...' : (isEditMode ? '✓✓' : '✓')}
          </button>
        </div>

      </div>
    </div>
  );
};