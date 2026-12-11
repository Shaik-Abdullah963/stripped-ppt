import request from 'supertest';
import app from '../server.js';
import { sequelize } from '../config/database.js';

const version = text => ({ slide_order: 0, layout_type: 'standard', markdown_content: text });
let deckA, deckB, slide;

beforeAll(async () => {
  await sequelize.sync({ force: true });
  deckA = (await request(app).post('/presentations').send({ title: 'A' })).body;
  deckB = (await request(app).post('/presentations').send({ title: 'B' })).body;
  slide = (await request(app).post(`/presentations/${deckA.id}/slides`).send({})).body;
});
afterAll(() => sequelize.close());

describe('version history', () => {
  it('keeps every save and returns the newest as latestVersion', async () => {
    await request(app).post(`/slides/${slide.id}/versions`).send(version('first')).expect(201);
    await request(app).post(`/slides/${slide.id}/versions`).send(version('second')).expect(201);

    const history = await request(app).get(`/slides/${slide.id}/versions`);
    expect(history.body.map(v => [v.version_number, v.markdown_content])).toEqual([[1, 'first'], [2, 'second']]);

    const slides = await request(app).get(`/presentations/${deckA.id}/slides`);
    expect(slides.body[0].latestVersion.markdown_content).toBe('second');
  });

  it('does not let an update change the version number', async () => {
    const [first] = (await request(app).get(`/slides/${slide.id}/versions`)).body;
    const res = await request(app).put(`/slides/${slide.id}/versions/${first.id}`).send({ version_number: 99 });
    expect(res.body.version_number).toBe(1);
  });
});

describe('error responses', () => {
  it('returns 400 when required fields are missing', async () => {
    await request(app).post('/presentations').send({}).expect(400);
    await request(app).post(`/slides/${slide.id}/versions`).send({ slide_order: 0 }).expect(400);
  });

  it('returns 400 as JSON for a malformed body', async () => {
    const res = await request(app).post('/presentations').type('json').send('{"title":');
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it("returns 404 for another presentation's slide", async () => {
    await request(app).get(`/presentations/${deckB.id}/slides/${slide.id}`).expect(404);
    await request(app).delete(`/presentations/${deckB.id}/slides/${slide.id}`).expect(404);
  });

  it('returns 404 as JSON for an unknown route', async () => {
    const res = await request(app).get('/nope');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'route not found' });
  });
});
