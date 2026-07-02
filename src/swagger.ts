import swaggerJsdoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Scalable REST API',
      version: '1.0.0',
      description: 'API docs for the Scalable REST API sample'
    },
    servers: [{ url: 'http://localhost:3000' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        AuthRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', example: 'user@example.com' },
            password: { type: 'string', example: 'Password123' },
            role: { type: 'string', enum: ['USER', 'ADMIN'], example: 'USER' }
          }
        },
        TaskRequest: {
          type: 'object',
          required: ['title'],
          properties: {
            title: { type: 'string', example: 'Finish assignment' },
            description: { type: 'string', example: 'Complete REST API deliverables' },
            status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE'], example: 'TODO' }
          }
        }
      }
    },
    paths: {
      '/health': {
        get: {
          summary: 'Health check',
          responses: { 200: { description: 'API is healthy' } }
        }
      },
      '/api/auth/register': {
        post: {
          summary: 'Register a user',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthRequest' } } }
          },
          responses: {
            201: { description: 'User registered' },
            400: { description: 'Validation error' },
            409: { description: 'Email already exists' }
          }
        }
      },
      '/api/auth/login': {
        post: {
          summary: 'Log in a user',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthRequest' } } }
          },
          responses: {
            200: { description: 'Authenticated' },
            401: { description: 'Invalid credentials' }
          }
        }
      },
      '/api/auth/refresh': {
        post: {
          summary: 'Refresh access token',
          responses: {
            200: { description: 'New access token issued' },
            401: { description: 'Refresh token missing or invalid' }
          }
        }
      },
      '/api/auth/logout': {
        post: {
          summary: 'Log out current user',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Logged out' },
            401: { description: 'Unauthorized' }
          }
        }
      },
      '/api/v1/tasks': {
        get: {
          summary: 'List tasks for current user; admins can pass all=true',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'all', in: 'query', schema: { type: 'boolean' }, required: false }],
          responses: { 200: { description: 'Task list' }, 401: { description: 'Unauthorized' } }
        },
        post: {
          summary: 'Create task',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/TaskRequest' } } }
          },
          responses: { 201: { description: 'Task created' }, 400: { description: 'Validation error' } }
        }
      },
      '/api/v1/tasks/{id}': {
        get: {
          summary: 'Get task by id',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 200: { description: 'Task found' }, 404: { description: 'Task not found' } }
        },
        put: {
          summary: 'Update task',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/TaskRequest' } } }
          },
          responses: { 200: { description: 'Task updated' }, 404: { description: 'Task not found' } }
        },
        delete: {
          summary: 'Delete task',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 200: { description: 'Task deleted' }, 404: { description: 'Task not found' } }
        }
      }
    }
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts']
});
