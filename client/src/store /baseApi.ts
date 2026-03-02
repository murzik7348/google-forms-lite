import { createApi } from '@reduxjs/toolkit/query/react'; 
import { graphqlRequestBaseQuery } from '@rtk-query/graphql-request-base-query';

export const baseApi = createApi({
    reducerPath: 'api',
    // Вказуємо корінь нашого GraphQL сервера
    baseQuery: graphqlRequestBaseQuery({
        url: 'http://localhost:4000',
    }),
    // Порожній
    endpoints: () => ({}),
});