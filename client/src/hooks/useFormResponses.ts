// Хук роутера, щоб витягти параметри з посилання (URL)
import { useParams } from 'react-router-dom';
// Запити для тяги до даних з нашого RTK Query API
import { useGetFormQuery, useGetResponsesQuery } from '../store/api/generatedApi';

// Кастомний хук для сторінки ВІДПОВІДЕЙ
export const useFormResponses = () => {
  // Витягуємо ID нашої форми з адресного рядка
  const { id } = useParams<{ id: string }>();

  // Робимо ПЕРШИЙ запит: тягнемо саму структуру форми (назву і самі питання)
  const { data: formData, isLoading: isFormLoading, error: formError } = useGetFormQuery({ id: id! }, { skip: !id });

  // Робимо ДРУГИЙ запит: тягнемо всі відповіді, які залишили юзери на цю форму
  const { data: responsesData, isLoading: isResponsesLoading, error: responsesError } = useGetResponsesQuery({ formId: id! }, { skip: !id });

  // Склеюємо результати двох запитів в один зручний об'єкт
  // Якщо форма завантажилась успішно — додаємо в неї масив responses
  const form = formData?.form ? {
    ...formData.form,
    // Зливаємо відповіді. Якщо їх ще немає з беку — підставляємо пустий масив
    responses: responsesData?.responses || []
  } : undefined;

  // Випльовуємо готові дані для нашої сторінки-компонента
  return {
    form,
    // Ми вантажимось доки вантажиться ХОЧА Б ОДИН з двох запитів
    isLoading: isFormLoading || isResponsesLoading,
    // В нас є помилка, якщо один з двох запитів впав
    error: formError || responsesError,
  };
};