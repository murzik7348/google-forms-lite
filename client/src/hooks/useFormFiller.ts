// Базовий хук для локального стейту
import { useState } from 'react';
// Хуки з роутеру для діставання ID форми та переходу між сторінками
import { useParams, useNavigate } from 'react-router-dom';
// Наші згенеровані API запити (читання форми та відправка відповідей)
import { useGetFormQuery, useSubmitResponseMutation } from '../store/api/generatedApi';

// Кастомний хук для сторінки ЗАПОВНЕННЯ форми
export const useFormFiller = () => {
    // Витягуємо ID поточної форми з адресного рядка
    const { id } = useParams<{ id: string }>();
    // Ініціалізуємо навігатор
    const navigate = useNavigate();

    // Тягнемо саму форму з бекенду (налаштування: не робити запит якщо ID немає)
    const { data, isLoading: isFormLoading, error: formError } = useGetFormQuery(
        { id: id! },
        { skip: !id }
    );

    // Достаємо функцію відправки результатів та її статус
    const [submitResponse, { isLoading: isSubmitting }] = useSubmitResponseMutation();

    // Локальний стейт для відповідей користувача
    // Ключ — це ID питання, а значення — це строка (або масив строк якщо це чекбокси)
    const [answers, setAnswers] = useState<Record<string, string | string[]>>({});

    // Функція, яка спрацьовує при кожному виборі/вводі тексту користувачем
    const handleAnswerChange = (questionId: string, value: string, type: string, checked?: boolean) => {
        // Оновлюємо стейт з урахуванням попереднього стейту (prev)
        setAnswers((prev) => {
            // Для чекбоксів логіка складна (бо можна обрати багато)
            if (type === 'CHECKBOX') {
                // Дістаємо вже обрані чекбокси (якщо є) або порожній масив
                const currentAnswers = (prev[questionId] as string[]) || [];

                // Якщо юзер поставив галочку — додаємо значення в масив
                if (checked) {
                    return { ...prev, [questionId]: [...currentAnswers, value] };
                } else {
                    // Якщо зняв галочку — викидаємо це значення з масиву
                    return { ...prev, [questionId]: currentAnswers.filter((v) => v !== value) };
                }
            } else {
                // Для тексту або радіокнопок — просто перезаписуємо єдине значення
                return { ...prev, [questionId]: value };
            }
        });
    };

    // Функція фінальної відправки відповідей на бекенд
    const handleSubmit = async () => {
        // Якщо немає ID форми — виходимо (аномалія)
        if (!id) return;

        // --- ВАЛІДАЦІЯ: перевіряємо чи всі обов'язкові питання заповнені ---
        if (data?.form?.questions) {
            // some() поверне true, якщо знайде хоча б одне незаповнене обов'язкове запитання
            const missingRequired = data.form.questions.some(q => {
                // Якщо запитання не обов'язкове — ігноруємо
                if (!q.required) return false;

                // Дістаємо відповідь юзера на це конкретне питання
                const answer = answers[q.id];

                // Якщо відповіді взагалі немає (undefined) — це помилка
                if (!answer) return true;
                // Якщо це масив (чекбокси) і він пустий — це теж помилка
                if (Array.isArray(answer) && answer.length === 0) return true;

                return false;
            });

            // Якщо валідація не пройшла — показуємо алерт і не відправляємо
            if (missingRequired) {
                alert("Будь ласка, заповніть всі обов'язкові поля!");
                return;
            }
        }

        try {
            // Форматуємо наші локальні відповіді в той формат, якого вимагає бекенд
            /* З { "id1": "Текст", "id2": ["Опція 1", "Опція 2"] }
               Робимо [{ questionId: "id1", value: ["Текст"] }, ...] */
            const formattedAnswers = Object.entries(answers).map(([questionId, value]) => ({
                questionId,
                // Бекенд завжди чекає масив строк у value, тому обертаємо звичайні стрінги
                value: Array.isArray(value) ? value : [value],
            }));

            // Відправляємо на бекенд сформований пакет даних
            await submitResponse({ formId: id, answers: formattedAnswers }).unwrap();

            // Після успіху повертаємо користувача на головну
            navigate('/');
            alert('Відповідь успішно збережено!');
        } catch (error) {
            // Ловимо і виводимо помилки, якщо щось зламалось під час запиту
            console.error('Submit failed:', error);
            alert('Виникла помилка при відправці форми.');
        }
    };

    // Віддаємо всі дані, щоб компонент сторінки міг їх відрендерити
    return {
        form: data?.form,
        isFormLoading,
        formError,
        answers,
        isSubmitting,
        handleAnswerChange,
        handleSubmit,
    };
};
