const express = require('express');
const app = express();
app.use(express.json());

const db = require('./firebase');

// Swagger UI setup
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const swaggerDocument = YAML.load('./openapi/user-service.yaml');

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// --- existing routes ---

// POST /users
app.post('/users', async (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Missing name or email' });

  try {
    const newUserRef = await db.collection('users').add({ name, email });
    const userSnap = await newUserRef.get();
    res.status(201).json({ id: newUserRef.id, ...userSnap.data() });
  } catch (err) {
    res.status(500).json({ error: 'Error saving user' });
  }
});

// GET /users/:id
app.get('/users/:id', async (req, res) => {
  try {
    const doc = await db.collection('users').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'User not found' });
    res.json({ id: doc.id, ...doc.data() });
  } catch (err) {
    res.status(500).json({ error: 'Error fetching user' });
  }
});

app.listen(3001, () => console.log('UserService running at http://localhost:3001'));
