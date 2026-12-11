import express from 'express';
import { sequelize } from './config/database.js';
import './models/associations.js';
import presentationsRouter from './routes/presentationRoute.js';
import slidesRouter from './routes/slide.js';
import slideVersionsRouter from './routes/slideVersions.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();
app.use(express.json());

app.get('/', (req, res) => res.send('OK'));
app.use('/presentations', presentationsRouter);
app.use('/presentations/:presentationId/slides', slidesRouter);
app.use('/slides/:slideId/versions', slideVersionsRouter);
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    const port = process.env.PORT || 3002;
    app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
  } catch (err) {
    console.error('Database startup failed:', err);
    process.exit(1);
  }
}

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
