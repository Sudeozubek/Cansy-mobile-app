process.env.NODE_ENV = 'test';
process.env.DATABASE_URL ??= 'postgresql://cansy:cansy_dev@localhost:5432/cansy';
process.env.JWT_SECRET ??= 'test-secret-key-at-least-32-characters-long';
