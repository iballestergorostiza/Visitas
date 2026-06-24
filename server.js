const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const DB = path.join(__dirname, 'visitors.json');

function load() {
  try { return JSON.parse(fs.readFileSync(DB, 'utf8')); } catch { return []; }
}

function save(data) {
  fs.writeFileSync(DB, JSON.stringify(data, null, 2));
}

// Las firmas base64 pueden ser grandes (~200KB cada una)
app.use(express.json({ limit: '10mb' }));
app.use(express.static(__dirname));

// Redirige la raíz al HTML principal
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'Control de Accesos.dc.html'));
});

// Obtener todos los visitantes
app.get('/api/visitors', (_req, res) => {
  res.json(load());
});

// Registrar entrada
app.post('/api/visitors', (req, res) => {
  const { id, name, company, type, entryTime, signature } = req.body;
  if (!id || !name || !entryTime) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }
  const data = load();
  if (data.find(v => v.id === id)) {
    return res.status(409).json({ error: 'ID duplicado' });
  }
  data.push({ id, name, company: company || '', type, entryTime, exitTime: null, signature: signature || '' });
  save(data);
  res.json({ ok: true });
});

// Registrar salida
app.patch('/api/visitors/:id', (req, res) => {
  const data = load();
  const idx = data.findIndex(v => v.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Visitante no encontrado' });
  data[idx] = { ...data[idx], exitTime: req.body.exitTime };
  save(data);
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\nControl de visitas en marcha → http://localhost:${PORT}\n`);
});
