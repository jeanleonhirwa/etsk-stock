const request = require('supertest');
const app = require('../index');

describe('Request Endpoints', () => {
  let token;
  let workerToken;

  beforeAll(async () => {
    // Login as a director to get a token for protected routes
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'director1@etsk.ac.rw',
        password: 'password123',
      });
    token = res.body.token;

    const workerRes = await request(app)
      .post('/api/auth/login')
      .send({
          email: 'worker1@etsk.ac.rw',
          password: 'password123',
      });
    workerToken = workerRes.body.token;
  });

  it('should allow a worker to create a new request', async () => {
    const res = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${workerToken}`)
      .send({
        request_note: 'Test request from test case',
        expected_return_date: '2026-01-01',
        items: [
          { item_id: 1, quantity: 5 }, // 5 Blue Pens
        ],
      });
    
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.status).toEqual('pending');
    expect(res.body.items[0].quantity_requested).toEqual(5);
  });

  it('should not allow access to requests without a token', async () => {
    const res = await request(app).get('/api/requests');
    expect(res.statusCode).toEqual(401);
  });

  it('should fetch all requests for an authenticated user', async () => {
    const res = await request(app)
      .get('/api/requests')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

});
