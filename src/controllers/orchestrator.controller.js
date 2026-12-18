const orchestratorService = require('../services/orchestrator.service');

function health(req, res) {
  res.json({ status: 'ok', service: 'orchestrator-service' });
}

async function createExecution(req, res) {
  try {
    const result = await orchestratorService.execute();
    res.status(200).json(result);
  } catch (error) {
    console.error(error.message);
    res.status(error.status || 500).json({ message: error.message });
  }
}

module.exports = { health, createExecution };