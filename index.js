const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// In-memory database
const db = {};

// Generate ID
function generateId() {
  return 'player_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Get default player data
function getDefaultData(id) {
  return {
    id: id,
    coins: 100,
    inventory: { kayu: 0, kelapa: 0 },
    progress: { api: false, kayu: 0, kelapa: 0, tidur: false, jelajah: 0 },
    lastPosition: { x: 0, y: 1.7, z: 0 },
    time: 0
  };
}

// API Endpoints
app.post('/api/start', (req, res) => {
  const id = generateId();
  db[id] = getDefaultData(id);
  res.json({ id: id });
});

app.get('/api/load', (req, res) => {
  const { id } = req.query;
  if (!id || !db[id]) {
    return res.status(404).json({ error: 'Player not found' });
  }
  res.json(db[id]);
});

app.post('/api/save', (req, res) => {
  const { id, position, time, inventory, progress } = req.body;
  if (!id || !db[id]) {
    return res.status(404).json({ error: 'Player not found' });
  }
  if (position) db[id].lastPosition = position;
  if (time !== undefined) db[id].time = time;
  if (inventory) db[id].inventory = inventory;
  if (progress) db[id].progress = progress;
  res.json({ success: true });
});

app.post('/api/collect', (req, res) => {
  const { id, item } = req.body;
  if (!id || !db[id]) {
    return res.status(404).json({ error: 'Player not found' });
  }
  if (item === 'kayu') {
    db[id].inventory.kayu = (db[id].inventory.kayu || 0) + 1;
    db[id].progress.kayu = (db[id].progress.kayu || 0) + 1;
  } else if (item === 'kelapa') {
    db[id].inventory.kelapa = (db[id].inventory.kelapa || 0) + 1;
    db[id].progress.kelapa = (db[id].progress.kelapa || 0) + 1;
  }
  res.json({ success: true, data: db[id] });
});

app.post('/api/spend', (req, res) => {
  const { id, amount } = req.body;
  if (!id || !db[id]) {
    return res.status(404).json({ error: 'Player not found' });
  }
  if (db[id].coins < amount) {
    return res.status(400).json({ error: 'Koin tidak cukup' });
  }
  db[id].coins -= amount;
  res.json({ success: true, coins: db[id].coins });
});

app.get('/api/missions', (req, res) => {
  const { id } = req.query;
  if (!id || !db[id]) {
    return res.status(404).json({ error: 'Player not found' });
  }
  const missions = [
    { id: 1, name: 'Pelopor API', description: 'Nyalakan api unggun', progress: db[id].progress.api ? 1 : 0, max: 1, reward: 50 },
    { id: 2, name: 'Pengumpul Kayu', description: 'Kumpulkan 10 kayu', progress: db[id].progress.kayu || 0, max: 10, reward: 30 },
    { id: 3, name: 'Pemanen Kelapa', description: 'Kumpulkan 5 kelapa', progress: db[id].progress.kelapa || 0, max: 5, reward: 30 },
    { id: 4, name: 'Istirahat', description: 'Tidur di tenda', progress: db[id].progress.tidur ? 1 : 0, max: 1, reward: 20 },
    { id: 5, name: 'Penjelajah', description: 'Jelajahi pulau', progress: Math.min(100, Math.floor(db[id].progress.jelajah || 0)), max: 100, reward: 100 }
  ];
  res.json(missions);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});