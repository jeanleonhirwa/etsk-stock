const request = require('supertest');
const app = require('../index'); // Adjust the path to your app's entry point

describe('Auth Endpoints', () => {
  it('should login a user with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'director1@etsk.ac.rw',
        password: 'password123',
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toEqual('director1@etsk.ac.rw');
  });

  it('should not login with incorrect credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'director1@etsk.ac.rw',
        password: 'wrongpassword',
      });
    expect(res.statusCode).toEqual(401);
  });
});
