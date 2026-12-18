const crypto = require('crypto');

const TIMEOUT_MS = 15000;   // máximo que esperamos a cada servicio

// Hace un POST con JSON y traduce los fallos a códigos del contrato
async function postJson(url, body) {
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
  } catch (err) {
    const error = new Error(`No se pudo contactar con ${url}: ${err.message}`);
    error.status = err.name === 'TimeoutError' ? 504 : 502;  // 504 = tardó demasiado
    throw error;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(`${url} respondió ${response.status}: ${JSON.stringify(data)}`);
    error.status = 502;   // 502 = un servicio de detrás ha fallado
    throw error;
  }
  return data;
}

// Flujo completo: adquirir → predecir → respuesta compacta
async function execute() {
  const correlationId = crypto.randomUUID();   // id para seguir la petición en los logs de los 3 servicios
  console.log(`[${correlationId}] Inicio de ejecución`);

  // Fase 1: adquisición
  const sample = await postJson(process.env.ACQUISITION_URL, {});
  console.log(`[${correlationId}] Muestra ${sample.dataId}:`, sample.features);

  // Fase 2: predicción
  const pred = await postJson(process.env.PREDICTION_URL, {
    features: sample.features,
    meta: { dataId: sample.dataId, source: 'orchestrator', correlationId }
  });
  console.log(`[${correlationId}] Predicción ${pred.predictionId}: ${pred.prediction}`);

  return {
    dataId: sample.dataId,
    predictionId: pred.predictionId,
    prediction: pred.prediction,
    timestamp: pred.timestamp
  };
}

module.exports = { execute };