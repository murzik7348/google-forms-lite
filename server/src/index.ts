import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

// Описуємо GraphQL схему
const typeDefs = `#graphql
  # -- Базові типи даних --
  type Question {
    id: ID!
    text: String!
    type: String! # TEXT, MULTIPLE_CHOICE, CHECKBOX, DATE
    options: [String!] # Варіанти відповідей (для TEXT/DATE буде null)
  }

  type Form {
    id: ID!
    title: String!
    description: String
    questions: [Question!]!
  }

  type Answer {
    questionId: ID!
    value: [String!]! # Масив, бо для CHECKBOX може бути декілька відповідей
  }

  type Response {
    id: ID! 
    formId: ID!
    answers: [Answer!]!
  }

  # -- Input-типи для мутацій (дані з фронтенду) --
  input QuestionInput {
    text: String!
    type: String!
    options: [String!]
  }

  input AnswerInput {
    questionId: ID!
    value: [String!]!
  }

  # -- Queries: отримання даних --
  type Query {
    forms: [Form!]!
    form(id: ID!): Form
    responses(formId: ID!): [Response!]!
  }

  # -- Mutations: зміна/запис даних --
  type Mutation {
    createForm(title: String!, description: String, questions: [QuestionInput!]!): Form!
    submitResponse(formId: ID!, answers: [AnswerInput!]!): Response!
  }
`;

// In-memory сховище (замість БД )
let forms: any[] = [];
let responses: any[] = [];

// Генератор унікальних ID
const generateId = () => Math.random().toString(36).substring(2, 9);

// Resolvers: логіка для обробки GraphQL запитів
const resolvers = {
  Query: {
    forms: () => forms,
    form: (_: any, args: { id: string }) => forms.find(f => f.id === args.id),
    responses: (_: any, args: { formId: string }) => responses.filter(r => r.formId === args.formId)
  },

  Mutation: {
    createForm: (_: any, args: any) => {
      const newForm = {
        id: generateId(),
        title: args.title,
        description: args.description,
        // Додаємо згенерований id до кожного питання
        questions: args.questions.map((q: any) => ({ ...q, id: generateId() }))
      };
      
      forms.push(newForm);
      return newForm;
    },

    submitResponse: (_: any, args: any) => {
      const newResponse = {
        id: generateId(),
        formId: args.formId,
        answers: args.answers
      };
      
      responses.push(newResponse);
      return newResponse;
    }
  }
};

// Ініціалізація та запуск Apollo Server
const server = new ApolloServer({
  typeDefs,
  resolvers
});

startStandaloneServer(server, {
  listen: { port: 4000 },
}).then(({ url }) => {
  console.log(`🚀 GraphQL server running at ${url}`);
});