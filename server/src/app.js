
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import applicationsRouter from './routes/applications.routes.js';
import companiesRouter from './routes/companies.routes.js';
import dashboardRouter from './routes/dashboard.routes.js';
import remindersRouter from './routes/reminders.routes.js';
import documentsRouter from './routes/documents.routes.js';
import authRouter from './routes/auth.routes.js';
import profileRouter from './routes/profile.routes.js';

import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/profile', profileRouter);
app.use('/api/applications', applicationsRouter);
app.use('/api/companies', companiesRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/reminders', remindersRouter);
app.use('/api/documents', documentsRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
