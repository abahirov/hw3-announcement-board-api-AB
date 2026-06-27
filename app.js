import express from 'express';
import { errors as celebrateErrors } from 'celebrate';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import announcementsRouter from './src/routes/announcements.routes.js';

const app = express();
const PORT = process.env.PORT || 3000;

const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Announcement Board API',
      version: '1.0.0',
      description: 'RESTful API дошки оголошень'
    },
    servers: [{ url: `http://localhost:${PORT}` }]
  },
  apis: ['./src/routes/*.js']
});

app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/announcements', announcementsRouter);

app.use((req, res) => {
  res.status(404).json({ message: 'Маршрут не знайдено' });
});

app.use(celebrateErrors());

app.use((err, req, res, next) => {
  if (err.code === 'P2025') {
    return res.status(404).json({ message: 'Оголошення не знайдено' });
  }

  console.error(err);
  res.status(500).json({ message: 'Внутрішня помилка сервера' });
});

app.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
  console.log(`Swagger docs: http://localhost:${PORT}/api-docs`);
});
