import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  // Звідки беремо схему (твій бекенд має бути запущений!)
  schema: 'http://localhost:4000',
  // Де лежать наші написані GraphQL запити
  documents: ['src/api/**/*.graphql'],
  // Куди генерувати готовий код
  generates: {
    'src/store/api/generatedApi.ts': {
      plugins: [
        'typescript',
        'typescript-operations',
        'typescript-rtk-query'
      ],
      config: {
        importBaseApiFrom: './baseApi',
        exportHooks: true
      }
    }
  }
};

export default config;