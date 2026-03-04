// Базові хуки React для роботи зі станом та життєвим циклом
import { useState, useEffect } from 'react';
// Хуки для навігації та діставання параметрів з URL (наприклад, ID форми)
import { useNavigate, useParams } from 'react-router-dom';
// Автоматично згенеровані хуки RTK Query для запитів на бекенд
import {
  useCreateFormMutation,
  useUpdateFormMutation,
  useGetFormQuery,
} from '../store/api/generatedApi';

// Варіанти типів запитань, які підтримує наша форма
export type QuestionType = 'TEXT' | 'MULTIPLE_CHOICE' | 'CHECKBOX' | 'DATE';

// Тип для нашого локального стейту під час створення або редагування форми
export interface QuestionState {
  // Тимчасовий ID, потрібен тільки щоб React міг відрізняти елементи (key)
  id: string;
  // Текст самого запитання
  text: string;
  // Тип запитання (текст, дата, вибір)
  type: QuestionType;
  // Масив варіантів відповідей (якщо тип це передбачає)
  options: string[];
  // Чи обов'язкове це запитання для заповнення
  required: boolean;
}

// Головний кастомний хук для конструктора форм
export const useFormBuilder = () => {
  // Хук для програмного переходу між сторінками
  const navigate = useNavigate();
  // Витягуємо ID форми з URL (якщо він там є)
  const { id } = useParams<{ id?: string }>();
  // Якщо ID є в URL — значить ми редагуємо вже існуючу форму
  const isEditMode = Boolean(id);

  // Дістаємо функцію створення форми та її статус загрузки
  const [createForm, { isLoading: isCreating }] = useCreateFormMutation();
  // Дістаємо функцію оновлення форми та її статус загрузки
  const [updateForm, { isLoading: isUpdating }] = useUpdateFormMutation();

  // Завантажуємо дані існуючої форми (ТІЛЬКИ якщо ми в режимі редагування)
  const { data: existingFormData, isLoading: isFormLoading } = useGetFormQuery(
    { id: id! },
    { skip: !isEditMode } // Якщо це створення нової форми — скіпаємо запит
  );

  // Локальні стейти для полів форми
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<QuestionState[]>([]);

  // Цей ефект спрацьовує, коли бекенд повертає нам дані існуючої форми
  useEffect(() => {
    // Якщо даних ще немає — виходимо
    if (!existingFormData?.form) return;

    // Записуємо отриману форму в змінну для зручності
    const form = existingFormData.form;

    // Заповнюємо наші локальні стейти даними з бекенду
    setTitle(form.title);
    setDescription(form.description ?? '');

    // Перебираємо питання з бекенду і кладемо їх в наш стейт, 
    // відфільтровуючи зайве поле __typename яке додає GraphQL
    setQuestions(
      (form.questions ?? []).map((q) => ({
        id: q.id,
        text: q.text,
        type: q.type as QuestionType,
        options: (q.options ?? []) as string[],
        required: q.required,
      }))
    );
  }, [existingFormData]);

  // --- ЛОГІКА РОБОТИ З ПИТАННЯМИ ---

  // Додавання нового порожнього запитання в кінець списку
  const addQuestion = () => {
    setQuestions([
      // Беремо всі існуючі питання
      ...questions,
      // Додаємо нове в кінець з випадковим UUID
      { id: crypto.randomUUID(), text: '', type: 'TEXT', options: [], required: false },
    ]);
  };

  // Оновлення будь-якого поля в конкретному запитанні
  // Generic <K> означає, що field має бути ключем з QuestionState, а value — відповідним типом
  const updateQuestion = <K extends keyof QuestionState>(
    questionId: string,
    field: K,
    value: QuestionState[K]
  ) => {
    // Проходимось по масиву. Якщо знайшли потрібне питання — оновлюємо тільки одне його поле
    setQuestions(questions.map((q) => (q.id === questionId ? { ...q, [field]: value } : q)));
  };

  // Видалення питання з масиву за його ID
  const removeQuestion = (questionId: string) => {
    // Залишаємо тільки ті питання, ID яких не збігається з видаленим
    setQuestions(questions.filter((q) => q.id !== questionId));
  };

  // --- ЛОГІКА РОБОТИ З ВАРІАНТАМИ ВІДПОВІДЕЙ ---

  // Додавання нового варіанту відповіді (для чекбоксів/радіо)
  const addOption = (questionId: string) => {
    setQuestions(
      questions.map((q) => {
        // Знаходимо потрібне запитання
        if (q.id === questionId) {
          // Додаємо в його масив options новий варіант
          return { ...q, options: [...q.options, `Варіант ${q.options.length + 1}`] };
        }
        return q;
      })
    );
  };

  // Оновлення тексту конкретного варіанту відповіді
  const updateOption = (questionId: string, optionIndex: number, newValue: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId) {
          // Робимо копію масиву варіантів
          const newOptions = [...q.options];
          // Записуємо нове значення за потрібним індексом
          newOptions[optionIndex] = newValue;
          // Повертаємо питання з оновленими варіантами
          return { ...q, options: newOptions };
        }
        return q;
      })
    );
  };

  // Видалення конкретного варіанту відповіді
  const removeOption = (questionId: string, optionIndex: number) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId) {
          // Фільтруємо варіанти — прибираємо той, чий індекс збігається з переданим
          return { ...q, options: q.options.filter((_, idx) => idx !== optionIndex) };
        }
        return q;
      })
    );
  };

  // --- ВІДПРАВКА НА СЕРВЕР ---

  // Функція для збереження форми (як нової, так і редагованої)
  const handleSave = async () => {
    // Валідація: якщо назва порожня — сваримось
    if (!title.trim()) {
      alert('Введіть назву форми!');
      return;
    }

    // Готуємо масив питань для відправки: 
    // Якщо тип текстовий або дата — масив options відправляємо як null (щоб не смітити в базі)
    const questionsInput = questions.map((q) => ({
      text: q.text,
      type: q.type,
      options: q.type === 'MULTIPLE_CHOICE' || q.type === 'CHECKBOX' ? q.options : null,
      required: q.required,
    }));

    try {
      // Якщо є ID — значить зберігаємо зміни (режим редагування)
      if (isEditMode && id) {
        // Викликаємо мутацію оновлення. .unwrap() викидає помилку в блок catch якщо щось піде не так
        await updateForm({ id, title, description, questions: questionsInput }).unwrap();
        alert('Форму успішно оновлено!');
        navigate('/'); // Повертаємось на головну
      } else {
        // Режим створення нової форми
        const response = await createForm({ title, description, questions: questionsInput }).unwrap();

        // Генеруємо публічне посилання для заповнення
        const formLink = `${window.location.origin}/forms/${response.createForm.id}/fill`;

        // Копіюємо посилання юзеру в буфер обміну
        await navigator.clipboard.writeText(formLink);

        alert(`Форму успішно створено!\n\nПосилання на заповнення скопійовано в буфер обміну:\n${formLink}`);
        navigate('/'); // Повертаємось на головну
      }
    } catch (error) {
      console.error('Помилка збереження:', error);
      alert('Виникла помилка при збереженні форми.');
    }
  };

  // --- ЗМІНА ПОРЯДКУ ПИТАНЬ (Drag & Drop) ---
  const reorderQuestions = (startIndex: number, endIndex: number) => {
    // Робимо неглибоку копію масиву запитань
    const reordered = Array.from(questions);
    // Вирізаємо елемент, який тягнемо
    const [removed] = reordered.splice(startIndex, 1);
    // Вставляємо його на нове місце
    reordered.splice(endIndex, 0, removed);
    // Оновлюємо стейт
    setQuestions(reordered);
  };

  // Повертаємо всі потрібні дані та функції з нашого хука, 
  // щоб компоненти могли їх використовувати
  return {
    isEditMode,
    isFormLoading,
    isLoading: isCreating || isUpdating, // Глобальний стан загрузки кнопки "Зберегти"
    title, setTitle,
    description, setDescription,
    questions,
    addQuestion, updateQuestion, removeQuestion,
    reorderQuestions,
    addOption, updateOption, removeOption,
    handleSave,
  };
};