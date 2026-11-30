import express from 'express';
import cors from 'cors';
import applicationsRouter from './routes/applications.routes.js';
import companiesRouter from './routes/companies.routes.js';
import dashboardRouter from './routes/dashboard.routes.js';
import remindersRouter from './routes/reminders.routes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/applications', applicationsRouter);
app.use('/api/companies', companiesRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/reminders', remindersRouter);

app.use(notFound);
app.use(errorHandler);

export default app;