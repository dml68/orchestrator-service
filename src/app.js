const express = require('express');
const cors = require('cors');
const orchestratorRoutes = require('./routes/orchestrator.routes');

const app = express();

app.use(cors());              // permite peticiones desde otros orígenes (el frontend)
app.use(express.json());
app.use('/', orchestratorRoutes);

module.exports = app;