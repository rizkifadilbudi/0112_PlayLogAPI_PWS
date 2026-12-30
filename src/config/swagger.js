const idParam = (name = 'id', description = 'ID resource') => ({
  name,
  in: 'path',
  required: true,
  description,
  schema: { type: 'integer', minimum: 1, example: 1 },
});

const paginationParams = [
  { name: 'page', in: 'query', schema: { type: 'integer', default: 1, minimum: 1 } },
  { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, minimum: 1, maximum: 50 } },
];

const commonErrorResponses = {
  400: {
    description: 'Validasi input gagal / bad request',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
      },
    },
  },
  401: {
    description: 'Tidak terautentikasi (token tidak ada / invalid / kedaluwarsa)',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
      },
    },
  },
  403: {
    description: 'Tidak memiliki izin (role / ownership ditolak)',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
      },
    },
  },
  404: {
    description: 'Resource tidak ditemukan',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
      },
    },
  },
};

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'PlayLog API',
    version: '1.0.0',
    description:
      'REST API untuk Tracker Backlog Game & Review Komunitas menggunakan Express.js, PostgreSQL (Supabase), Sequelize ORM, JWT (Access & Refresh Token), bcrypt, Rate Limit, Multer, dan RAWG External API.',
  },
  servers: [
    {
      url: '/api',
      description: 'Current Server (Vercel / Local)',
    },
    {
      url: 'http://localhost:3000/api',
      description: 'Local Development Server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validasi input gagal.' },
          errors: {
            type: 'array',
            nullable: true,
            items: {
              type: 'object',
              properties: {
                field: { type: 'string', example: 'email' },
                message: { type: 'string', example: 'Format email tidak valid.' },
              },
            },
          },
        },
      },
      PaginationMeta: {
        type: 'object',
        properties: {
          total: { type: 'integer', example: 25 },
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          total_pages: { type: 'integer', example: 3 },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 2 },
          username: { type: 'string', example: 'gamer_satu' },
          email: { type: 'string', example: 'gamer@playlog.local' },
          role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
          avatar_url: { type: 'string', nullable: true, example: '/uploads/avatars/avatar-123.png' },
          bio: { type: 'string', nullable: true, example: 'RPG & Indie game enthusiast' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      Genre: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Action RPG' },
          slug: { type: 'string', example: 'action-rpg' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      Game: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          rawg_id: { type: 'integer', nullable: true, example: 326243 },
          title: { type: 'string', example: 'Elden Ring' },
          developer: { type: 'string', example: 'FromSoftware' },
          publisher: { type: 'string', nullable: true, example: 'Bandai Namco' },
          platform: { type: 'string', example: 'PC, PS5, Xbox Series X' },
          release_year: { type: 'integer', nullable: true, example: 2022 },
          description: { type: 'string', nullable: true },
          cover_url: { type: 'string', nullable: true, example: '/uploads/covers/cover-123.jpg' },
          created_by: { type: 'integer', nullable: true, example: 1 },
          genres: {
            type: 'array',
            items: { $ref: '#/components/schemas/Genre' },
          },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      PlayLog: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          user_id: { type: 'integer', example: 2 },
          game_id: { type: 'integer', example: 1 },
          status: {
            type: 'string',
            enum: ['wishlist', 'playing', 'completed', 'dropped'],
            example: 'playing',
          },
          progress_percent: { type: 'integer', minimum: 0, maximum: 100, example: 40 },
          hours_played: { type: 'number', example: 18.5 },
          started_at: { type: 'string', format: 'date', nullable: true, example: '2026-12-01' },
          completed_at: { type: 'string', format: 'date', nullable: true, example: null },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      ProgressNote: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          play_log_id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Kalahkan Margit' },
          note: { type: 'string', example: 'Akhirnya menang setelah 12 percobaan.' },
          screenshot_url: {
            type: 'string',
            nullable: true,
            example: '/uploads/screenshots/ss-123.png',
          },
          logged_at: { type: 'string', format: 'date-time' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      Review: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          user_id: { type: 'integer', example: 2 },
          game_id: { type: 'integer', example: 1 },
          rating: { type: 'integer', minimum: 1, maximum: 10, example: 9 },
          title: { type: 'string', example: 'Masterpiece Open-World!' },
          content: {
            type: 'string',
            example: 'Eksplorasi sangat memuaskan dan desain boss luar biasa.',
          },
          is_spoiler: { type: 'boolean', example: false },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  tags: [
    { name: 'System', description: 'Status dan kesehatan server API' },
    { name: 'Auth', description: 'Registrasi, Login, Refresh Token, Logout, dan Profil' },
    { name: 'Users', description: 'Manajemen pengguna & role (Admin)' },
    { name: 'Genres', description: 'CRUDS Genre Game' },
    { name: 'Games', description: 'CRUDS Katalog Game, Upload Cover & RAWG External API' },
    { name: 'PlayLogs', description: 'CRUDS Tracker Backlog Game' },
    { name: 'ProgressNotes', description: 'CRUDS Catatan Progres & Upload Screenshot' },
    { name: 'Reviews', description: 'CRUDS Ulasan & Rating Komunitas' },
  ],
  paths: {
    // ==================== SYSTEM ====================
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check API',
        responses: {
          200: {
            description: 'Server API berjalan normal',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'PlayLog API berjalan dengan baik.' },
                    timestamp: { type: 'string', format: 'date-time' },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ==================== AUTH ====================
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register akun baru',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'email', 'password'],
                properties: {
                  username: { type: 'string', example: 'gamer_baru' },
                  email: { type: 'string', example: 'gamer_baru@mail.com' },
                  password: { type: 'string', example: 'Rahasia123!' },
                  bio: { type: 'string', example: 'Suka game RPG dan Indie' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Registrasi berhasil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Registrasi berhasil.' },
                    data: {
                      type: 'object',
                      properties: { user: { $ref: '#/components/schemas/User' } },
                    },
                  },
                },
              },
            },
          },
          400: commonErrorResponses[400],
          409: { description: 'Username atau email sudah terdaftar' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login dan dapatkan JWT Access & Refresh Token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'gamer@playlog.local' },
                  password: { type: 'string', example: 'Gamer123!' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Login berhasil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Login berhasil.' },
                    data: {
                      type: 'object',
                      properties: {
                        user: { $ref: '#/components/schemas/User' },
                        access_token: { type: 'string' },
                        refresh_token: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          401: commonErrorResponses[401],
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Perbarui Access Token menggunakan Refresh Token (rotasi token)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refresh_token'],
                properties: { refresh_token: { type: 'string' } },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Token berhasil diperbarui',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Token berhasil diperbarui.' },
                    data: {
                      type: 'object',
                      properties: {
                        access_token: { type: 'string' },
                        refresh_token: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          401: commonErrorResponses[401],
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout & revoke Refresh Token',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refresh_token'],
                properties: { refresh_token: { type: 'string' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Logout berhasil' },
          401: commonErrorResponses[401],
          404: commonErrorResponses[404],
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Ambil profil pengguna saat ini',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Profil pengguna berhasil diambil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    data: {
                      type: 'object',
                      properties: { user: { $ref: '#/components/schemas/User' } },
                    },
                  },
                },
              },
            },
          },
          401: commonErrorResponses[401],
        },
      },
      put: {
        tags: ['Auth'],
        summary: 'Perbarui profil & upload avatar (multipart/form-data)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  username: { type: 'string' },
                  bio: { type: 'string' },
                  password: { type: 'string' },
                  avatar: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Profil berhasil diperbarui' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
        },
      },
    },

    // ==================== USERS (ADMIN) ====================
    '/users': {
      get: {
        tags: ['Users'],
        summary: 'Daftar & cari seluruh pengguna (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'role', in: 'query', schema: { type: 'string', enum: ['user', 'admin'] } },
          ...paginationParams,
        ],
        responses: {
          200: {
            description: 'Daftar pengguna berhasil diambil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    data: { type: 'array', items: { $ref: '#/components/schemas/User' } },
                    meta: { $ref: '#/components/schemas/PaginationMeta' },
                  },
                },
              },
            },
          },
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
        },
      },
    },
    '/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Detail pengguna berdasarkan ID (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID pengguna')],
        responses: {
          200: { description: 'Detail pengguna berhasil diambil' },
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
      delete: {
        tags: ['Users'],
        summary: 'Hapus pengguna berdasarkan ID (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID pengguna')],
        responses: {
          200: { description: 'Pengguna berhasil dihapus' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
    },
    '/users/{id}/role': {
      patch: {
        tags: ['Users'],
        summary: 'Ubah role pengguna (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID pengguna')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['role'],
                properties: {
                  role: { type: 'string', enum: ['user', 'admin'], example: 'admin' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Role pengguna berhasil diperbarui' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
    },

    // ==================== GENRES ====================
    '/genres': {
      get: {
        tags: ['Genres'],
        summary: 'Daftar & cari genre game',
        parameters: [{ name: 'search', in: 'query', schema: { type: 'string' } }],
        responses: {
          200: {
            description: 'Daftar genre berhasil diambil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Genre' } },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Genres'],
        summary: 'Tambah genre baru (Admin)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'Simulation' },
                  slug: { type: 'string', example: 'simulation' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Genre berhasil ditambahkan' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          409: { description: 'Genre sudah terdaftar' },
        },
      },
    },
    '/genres/{id}': {
      get: {
        tags: ['Genres'],
        summary: 'Detail genre beserta daftar game terkait',
        parameters: [idParam('id', 'ID genre')],
        responses: {
          200: { description: 'Detail genre berhasil diambil' },
          404: commonErrorResponses[404],
        },
      },
      put: {
        tags: ['Genres'],
        summary: 'Perbarui genre (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID genre')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', example: 'Horror' },
                  slug: { type: 'string', example: 'horror' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Genre berhasil diperbarui' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
      delete: {
        tags: ['Genres'],
        summary: 'Hapus genre (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID genre')],
        responses: {
          200: { description: 'Genre berhasil dihapus' },
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
    },

    // ==================== GAMES & RAWG API ====================
    '/games/external/search': {
      get: {
        tags: ['Games'],
        summary: 'Cari game langsung dari RAWG API (External API Consumption)',
        parameters: [
          {
            name: 'search',
            in: 'query',
            required: true,
            schema: { type: 'string', example: 'elden ring' },
          },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, maximum: 20 } },
        ],
        responses: {
          200: { description: 'Hasil pencarian game dari RAWG API' },
          400: commonErrorResponses[400],
          502: { description: 'Gagal menghubungi RAWG API' },
        },
      },
    },
    '/games/import/{rawgId}': {
      post: {
        tags: ['Games'],
        summary: 'Import game & genre otomatis dari RAWG API ke katalog lokal (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'rawgId',
            in: 'path',
            required: true,
            description: 'ID game dari RAWG API',
            schema: { type: 'integer', example: 3328 },
          },
        ],
        responses: {
          201: { description: 'Game berhasil di-import dari RAWG API' },
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
          409: { description: 'Game dari RAWG sudah ada di katalog lokal' },
        },
      },
    },
    '/games': {
      get: {
        tags: ['Games'],
        summary: 'Daftar, filter & cari katalog game lokal',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'platform', in: 'query', schema: { type: 'string' } },
          { name: 'genre', in: 'query', schema: { type: 'string' } },
          { name: 'release_year', in: 'query', schema: { type: 'integer', example: 2022 } },
          ...paginationParams,
        ],
        responses: {
          200: {
            description: 'Daftar game berhasil diambil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Game' } },
                    meta: { $ref: '#/components/schemas/PaginationMeta' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Games'],
        summary: 'Tambah game baru + upload cover (Admin)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['title', 'developer', 'platform'],
                properties: {
                  title: { type: 'string', example: 'Persona 5 Royal' },
                  developer: { type: 'string', example: 'Atlus' },
                  publisher: { type: 'string', example: 'SEGA' },
                  platform: { type: 'string', example: 'PC, PS5, Switch' },
                  release_year: { type: 'integer', example: 2020 },
                  description: { type: 'string' },
                  genre_ids: { type: 'string', example: '1,2' },
                  cover: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Game berhasil ditambahkan' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
        },
      },
    },
    '/games/{id}': {
      get: {
        tags: ['Games'],
        summary: 'Detail game beserta genres, reviews, dan statistik rating',
        parameters: [idParam('id', 'ID game')],
        responses: {
          200: { description: 'Detail game berhasil diambil' },
          404: commonErrorResponses[404],
        },
      },
      put: {
        tags: ['Games'],
        summary: 'Perbarui data game & cover (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID game')],
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  developer: { type: 'string' },
                  publisher: { type: 'string' },
                  platform: { type: 'string' },
                  release_year: { type: 'integer' },
                  description: { type: 'string' },
                  genre_ids: { type: 'string', example: '1,3' },
                  cover: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Data game berhasil diperbarui' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
      delete: {
        tags: ['Games'],
        summary: 'Hapus game dari katalog (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID game')],
        responses: {
          200: { description: 'Game berhasil dihapus' },
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
    },

    // ==================== PLAY LOGS ====================
    '/play-logs': {
      get: {
        tags: ['PlayLogs'],
        summary: 'Daftar, filter & cari backlog game milik pengguna',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'status',
            in: 'query',
            schema: { type: 'string', enum: ['wishlist', 'playing', 'completed', 'dropped'] },
          },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          ...paginationParams,
        ],
        responses: {
          200: {
            description: 'Daftar backlog game berhasil diambil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    data: { type: 'array', items: { $ref: '#/components/schemas/PlayLog' } },
                    meta: { $ref: '#/components/schemas/PaginationMeta' },
                  },
                },
              },
            },
          },
          401: commonErrorResponses[401],
        },
      },
      post: {
        tags: ['PlayLogs'],
        summary: 'Tambahkan game ke backlog',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['game_id'],
                properties: {
                  game_id: { type: 'integer', example: 1 },
                  status: {
                    type: 'string',
                    enum: ['wishlist', 'playing', 'completed', 'dropped'],
                    example: 'playing',
                  },
                  progress_percent: { type: 'integer', minimum: 0, maximum: 100, example: 35 },
                  hours_played: { type: 'number', example: 14.5 },
                  started_at: { type: 'string', format: 'date', example: '2026-12-01' },
                  completed_at: { type: 'string', format: 'date', nullable: true },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Game berhasil ditambahkan ke backlog' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
          404: commonErrorResponses[404],
          409: { description: 'Game sudah ada di backlog pengguna' },
        },
      },
    },
    '/play-logs/{id}': {
      get: {
        tags: ['PlayLogs'],
        summary: 'Detail backlog beserta daftar catatan progres',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID play log')],
        responses: {
          200: { description: 'Detail backlog berhasil diambil' },
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
      put: {
        tags: ['PlayLogs'],
        summary: 'Perbarui status, persentase progres, atau jam bermain backlog',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID play log')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: {
                    type: 'string',
                    enum: ['wishlist', 'playing', 'completed', 'dropped'],
                    example: 'completed',
                  },
                  progress_percent: { type: 'integer', minimum: 0, maximum: 100, example: 100 },
                  hours_played: { type: 'number', example: 60.5 },
                  started_at: { type: 'string', format: 'date', nullable: true },
                  completed_at: { type: 'string', format: 'date', example: '2026-12-30' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Data backlog berhasil diperbarui' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
      delete: {
        tags: ['PlayLogs'],
        summary: 'Hapus game dari backlog',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID play log')],
        responses: {
          200: { description: 'Game berhasil dihapus dari backlog' },
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
    },

    // ==================== PROGRESS NOTES ====================
    '/progress-notes': {
      get: {
        tags: ['ProgressNotes'],
        summary: 'Daftar, filter & cari catatan progres milik pengguna',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'play_log_id', in: 'query', schema: { type: 'integer' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          ...paginationParams,
        ],
        responses: {
          200: {
            description: 'Daftar catatan progres berhasil diambil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    data: { type: 'array', items: { $ref: '#/components/schemas/ProgressNote' } },
                    meta: { $ref: '#/components/schemas/PaginationMeta' },
                  },
                },
              },
            },
          },
          401: commonErrorResponses[401],
        },
      },
      post: {
        tags: ['ProgressNotes'],
        summary: 'Buat catatan progres baru + upload screenshot',
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['play_log_id', 'title', 'note'],
                properties: {
                  play_log_id: { type: 'integer', example: 1 },
                  title: { type: 'string', example: 'Kalahkan Margit' },
                  note: { type: 'string', example: 'Akhirnya menang setelah 12 percobaan.' },
                  logged_at: { type: 'string', format: 'date-time' },
                  screenshot: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Catatan progres berhasil ditambahkan' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
    },
    '/progress-notes/{id}': {
      get: {
        tags: ['ProgressNotes'],
        summary: 'Detail catatan progres berdasarkan ID',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID catatan progres')],
        responses: {
          200: { description: 'Detail catatan progres berhasil diambil' },
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
      put: {
        tags: ['ProgressNotes'],
        summary: 'Perbarui catatan progres & ganti screenshot',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID catatan progres')],
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  note: { type: 'string' },
                  logged_at: { type: 'string', format: 'date-time' },
                  screenshot: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Catatan progres berhasil diperbarui' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
      delete: {
        tags: ['ProgressNotes'],
        summary: 'Hapus catatan progres',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID catatan progres')],
        responses: {
          200: { description: 'Catatan progres berhasil dihapus' },
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
    },

    // ==================== REVIEWS ====================
    '/reviews': {
      get: {
        tags: ['Reviews'],
        summary: 'Daftar, filter & cari review komunitas',
        parameters: [
          { name: 'game_id', in: 'query', schema: { type: 'integer' } },
          { name: 'user_id', in: 'query', schema: { type: 'integer' } },
          { name: 'min_rating', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 10 } },
          { name: 'is_spoiler', in: 'query', schema: { type: 'boolean' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          ...paginationParams,
        ],
        responses: {
          200: {
            description: 'Daftar review komunitas berhasil diambil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Review' } },
                    meta: { $ref: '#/components/schemas/PaginationMeta' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Reviews'],
        summary: 'Tulis review untuk game',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['game_id', 'rating', 'title', 'content'],
                properties: {
                  game_id: { type: 'integer', example: 1 },
                  rating: { type: 'integer', minimum: 1, maximum: 10, example: 9 },
                  title: { type: 'string', example: 'Masterpiece Open-World!' },
                  content: {
                    type: 'string',
                    example: 'Eksplorasi sangat memuaskan dan desain boss luar biasa.',
                  },
                  is_spoiler: { type: 'boolean', example: false },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Review berhasil dipublikasikan' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
          404: commonErrorResponses[404],
          409: { description: 'Pengguna sudah menulis review untuk game ini' },
        },
      },
    },
    '/reviews/{id}': {
      get: {
        tags: ['Reviews'],
        summary: 'Detail review komunitas berdasarkan ID',
        parameters: [idParam('id', 'ID review')],
        responses: {
          200: { description: 'Detail review berhasil diambil' },
          404: commonErrorResponses[404],
        },
      },
      put: {
        tags: ['Reviews'],
        summary: 'Perbarui review pribadi (Owner)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID review')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  rating: { type: 'integer', minimum: 1, maximum: 10, example: 10 },
                  title: { type: 'string', example: 'Masterpiece Wajib Main!' },
                  content: {
                    type: 'string',
                    example: 'Setelah tamat 100%, game ini benar-benar layak dapat nilai sempurna.',
                  },
                  is_spoiler: { type: 'boolean', example: false },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Review berhasil diperbarui' },
          400: commonErrorResponses[400],
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
      delete: {
        tags: ['Reviews'],
        summary: 'Hapus review (Owner atau Moderasi Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [idParam('id', 'ID review')],
        responses: {
          200: { description: 'Review berhasil dihapus' },
          401: commonErrorResponses[401],
          403: commonErrorResponses[403],
          404: commonErrorResponses[404],
        },
      },
    },
  },
};

module.exports = swaggerSpec;
