const swaggerJsdoc = require('swagger-jsdoc');

// ---- small helpers so the paths below stay readable -------------------------------------

const json = (schema) => ({ 'application/json': { schema } });
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const envelope = (dataSchema, extra = {}) => ({
  type: 'object',
  properties: { success: { type: 'boolean', example: true }, data: dataSchema, ...extra },
});

const errorResponse = (description) => ({ description, content: json(ref('ErrorResponse')) });
const responses = {
  validation: errorResponse('Validation failed (VALIDATION_ERROR)'),
  unauthorized: errorResponse('Missing, invalid or expired token (UNAUTHORIZED)'),
  notFound: errorResponse('Note not found, or it belongs to another user (NOT_FOUND)'),
  conflict: errorResponse('Email already registered (CONFLICT)'),
  tooMany: errorResponse('Rate limit exceeded (TOO_MANY_REQUESTS)'),
};

const secured = [{ bearerAuth: [] }];

const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'Note id',
  schema: { type: 'integer', minimum: 1, example: 1 },
};

const listParams = [
  { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
  { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50, default: 10 } },
  {
    name: 'search',
    in: 'query',
    description: 'Case-insensitive match on title or content',
    schema: { type: 'string', maxLength: 100 },
  },
  {
    name: 'sort',
    in: 'query',
    schema: { type: 'string', enum: ['updated_at', 'created_at', 'title'], default: 'updated_at' },
  },
  {
    name: 'order',
    in: 'query',
    schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
  },
];

const binary = { type: 'string', format: 'binary' };

// ---- the OpenAPI document --------------------------------------------------------------

const definition = {
  openapi: '3.0.3',
  info: {
    title: 'Notes App API',
    version: '1.0.0',
    description:
      'REST API for the Notes App. Log in (or sign up) to get an `accessToken`, then click ' +
      '**Authorize** and paste it. The refresh token travels in an httpOnly cookie.',
  },
  servers: [{ url: '/api', description: 'This server' }],
  tags: [
    { name: 'Health', description: 'Service status' },
    { name: 'Auth', description: 'Sign up, log in and session handling' },
    { name: 'Notes', description: 'Create, read, update and delete your own notes' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Ali Khan' },
          email: { type: 'string', format: 'email', example: 'ali@example.com' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Note: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Shopping list' },
          content: { type: 'string', description: 'Sanitized HTML', example: '<p>Milk</p>' },
          isPinned: { type: 'boolean', example: false },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      NoteCreate: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string', minLength: 1, maxLength: 200 },
          content: { type: 'string', maxLength: 100000, description: 'HTML from the editor' },
        },
      },
      NoteUpdate: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string', minLength: 1, maxLength: 200 },
          content: {
            type: 'string',
            maxLength: 100000,
            description: 'Omit to keep current content',
          },
        },
      },
      SignupRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 50, example: 'Ali Khan' },
          email: { type: 'string', format: 'email', example: 'ali@example.com' },
          password: {
            type: 'string',
            minLength: 8,
            maxLength: 72,
            description: 'At least one letter and one number',
            example: 'Passw0rdX',
          },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'ali@example.com' },
          password: { type: 'string', example: 'Passw0rdX' },
        },
      },
      AuthData: {
        type: 'object',
        properties: { user: ref('User'), accessToken: { type: 'string' } },
      },
      PageMeta: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          total: { type: 'integer', example: 25 },
          totalPages: { type: 'integer', example: 3 },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: {
              code: { type: 'string', example: 'VALIDATION_ERROR' },
              message: { type: 'string', example: 'Invalid input' },
              requestId: { type: 'string', format: 'uuid' },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: { field: { type: 'string' }, message: { type: 'string' } },
                },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Service status',
        responses: {
          200: {
            description: 'Service is running',
            content: json({
              type: 'object',
              properties: {
                status: { type: 'string', example: 'ok' },
                uptime: { type: 'number', example: 123.4 },
                timestamp: { type: 'string', format: 'date-time' },
              },
            }),
          },
        },
      },
    },
    '/auth/signup': {
      post: {
        tags: ['Auth'],
        summary: 'Create an account',
        description: 'Also sets the httpOnly `refreshToken` cookie. Rate limited per IP.',
        requestBody: { required: true, content: json(ref('SignupRequest')) },
        responses: {
          201: { description: 'Account created', content: json(envelope(ref('AuthData'))) },
          400: responses.validation,
          409: responses.conflict,
          429: responses.tooMany,
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in',
        description:
          'Also sets the httpOnly `refreshToken` cookie. Failed attempts are rate limited per IP ' +
          '(default: 5 per 15 minutes).',
        requestBody: { required: true, content: json(ref('LoginRequest')) },
        responses: {
          200: { description: 'Logged in', content: json(envelope(ref('AuthData'))) },
          400: responses.validation,
          401: errorResponse('Invalid email or password (UNAUTHORIZED)'),
          429: responses.tooMany,
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Get a new access token',
        description: 'Uses the `refreshToken` cookie; no body is needed.',
        responses: {
          200: {
            description: 'New access token',
            content: json(
              envelope({ type: 'object', properties: { accessToken: { type: 'string' } } })
            ),
          },
          401: responses.unauthorized,
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Log out',
        description: 'Revokes the refresh token and clears the cookie.',
        security: secured,
        responses: {
          200: {
            description: 'Logged out',
            content: json(
              envelope({ type: 'object', properties: { message: { type: 'string' } } })
            ),
          },
          401: responses.unauthorized,
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Current user',
        security: secured,
        responses: {
          200: {
            description: 'The logged-in user',
            content: json(envelope({ type: 'object', properties: { user: ref('User') } })),
          },
          401: responses.unauthorized,
        },
      },
    },
    '/notes': {
      get: {
        tags: ['Notes'],
        summary: 'List my notes (paginated)',
        security: secured,
        parameters: listParams,
        responses: {
          200: {
            description: 'A page of notes, newest first by default',
            content: json(
              envelope({ type: 'array', items: ref('Note') }, { meta: ref('PageMeta') })
            ),
          },
          400: responses.validation,
          401: responses.unauthorized,
        },
      },
      post: {
        tags: ['Notes'],
        summary: 'Create a note',
        description:
          'HTML content is sanitized: scripts, event handlers and unsafe links are removed.',
        security: secured,
        requestBody: { required: true, content: json(ref('NoteCreate')) },
        responses: {
          201: { description: 'Note created', content: json(envelope(ref('Note'))) },
          400: responses.validation,
          401: responses.unauthorized,
        },
      },
    },
    '/notes/export': {
      get: {
        tags: ['Notes'],
        summary: 'Download all your notes',
        description:
          'Returns every note as a file attachment. `docx` and `pdf` are for reading and sharing; ' +
          '`json` is a backup that can be restored with `/notes/import`.',
        security: secured,
        parameters: [
          {
            name: 'format',
            in: 'query',
            schema: { type: 'string', enum: ['json', 'docx', 'pdf'] },
          },
        ],
        responses: {
          200: {
            description: 'The file, as an attachment',
            content: {
              'application/json': { schema: binary },
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
                schema: binary,
              },
              'application/pdf': { schema: binary },
            },
          },
          400: responses.validation,
          401: responses.unauthorized,
        },
      },
    },
    '/notes/import': {
      post: {
        tags: ['Notes'],
        summary: 'Restore notes from a .json file (max 2 MB)',
        security: secured,
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: { type: 'object', properties: { file: binary } },
            },
          },
        },
        responses: {
          200: { description: 'data: { imported, skipped, errors }' },
          400: responses.validation,
          401: responses.unauthorized,
          413: errorResponse('File too large (PAYLOAD_TOO_LARGE)'),
        },
      },
    },
    '/notes/{id}': {
      get: {
        tags: ['Notes'],
        summary: 'Get one of my notes',
        security: secured,
        parameters: [idParam],
        responses: {
          200: { description: 'The note', content: json(envelope(ref('Note'))) },
          400: responses.validation,
          401: responses.unauthorized,
          404: responses.notFound,
        },
      },
      put: {
        tags: ['Notes'],
        summary: 'Update one of my notes',
        security: secured,
        parameters: [idParam],
        requestBody: { required: true, content: json(ref('NoteUpdate')) },
        responses: {
          200: { description: 'The updated note', content: json(envelope(ref('Note'))) },
          400: responses.validation,
          401: responses.unauthorized,
          404: responses.notFound,
        },
      },
      delete: {
        tags: ['Notes'],
        summary: 'Delete one of my notes',
        security: secured,
        parameters: [idParam],
        responses: {
          204: { description: 'Deleted (no body)' },
          400: responses.validation,
          401: responses.unauthorized,
          404: responses.notFound,
        },
      },
    },
  },
};

// swagger-jsdoc validates the definition and returns the final OpenAPI object.
// (`apis` is empty because the paths are described above, in one place.)
const swaggerSpec = swaggerJsdoc({ definition, apis: [] });

module.exports = swaggerSpec;
