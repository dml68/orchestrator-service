const express = require('express');
const orchestratorRoutes = require('./routes/orchestrator.routes');

const app = express();

// CORS: permite que una página web de otro origen (el frontend) llame a esta API
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  res.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json());
app.use('/', orchestratorRoutes);

module.exports = app;