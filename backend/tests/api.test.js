const request = require('supertest');
const app     = require('../server');

// ─── Auth Tests ───────────────────────────────
describe('POST /api/auth/register', () => {
  it('should register a new user and return a token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: `test${Date.now()}@test.com`, password: 'password123' });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.name).toBe('Test User');
  });

  it('should reject registration with missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'noname@test.com' });

    expect(res.statusCode).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  it('should reject invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@test.com', password: 'wrongpass' });

    expect(res.statusCode).toBe(401);
  });
});

// ─── Books Tests ──────────────────────────────
describe('GET /api/books', () => {
  it('should return a list of books with pagination', async () => {
    const res = await request(app).get('/api/books?page=1&limit=5');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('books');
    expect(res.body).toHaveProperty('total');
    expect(res.body).toHaveProperty('totalPages');
    expect(Array.isArray(res.body.books)).toBe(true);
  });

  it('should filter books by genre', async () => {
    const res = await request(app).get('/api/books?genre=Fiction');
    expect(res.statusCode).toBe(200);
    res.body.books.forEach(b => expect(b.genre).toBe('Fiction'));
  });
});

describe('GET /api/books/:id', () => {
  it('should return 404 for a non-existent book', async () => {
    const res = await request(app).get('/api/books/000000000000000000000000');
    expect(res.statusCode).toBe(404);
  });
});

// ─── Health Check ─────────────────────────────
describe('GET /health', () => {
  it('should return status OK', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('OK');
  });
});
