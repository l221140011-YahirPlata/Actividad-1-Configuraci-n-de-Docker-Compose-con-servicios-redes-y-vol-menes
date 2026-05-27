require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Configuración de la conexión a PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'practicadb',
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD || 'admin123',
});

// Inicializar tabla si no existe
async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS productos (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        descripcion TEXT,
        precio NUMERIC(10,2) NOT NULL,
        stock INTEGER DEFAULT 0,
        creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insertar datos de ejemplo si la tabla está vacía
    const { rows } = await pool.query('SELECT COUNT(*) FROM productos');
    if (parseInt(rows[0].count) === 0) {
      await pool.query(`
        INSERT INTO productos (nombre, descripcion, precio, stock) VALUES
        ('Laptop', 'Laptop Dell Inspiron 15', 12999.99, 10),
        ('Mouse', 'Mouse inalámbrico Logitech', 349.50, 50),
        ('Teclado', 'Teclado mecánico RGB', 899.00, 25),
        ('Monitor', 'Monitor LG 24 pulgadas', 4500.00, 15)
      `);
      console.log('Datos de ejemplo insertados');
    }

    console.log('Base de datos inicializada correctamente');
  } catch (err) {
    console.error('Error inicializando BD:', err.message);
    setTimeout(initDB, 3000);
  }
}

// ===== RUTAS =====

// Estado del servidor
app.get('/', (req, res) => {
  res.json({
    mensaje: 'API Docker Compose - Practica',
    version: '1.0.0',
    status: 'activo',
    endpoints: [
      'GET  /health        - Estado de la API y BD',
      'GET  /productos     - Listar todos los productos',
      'GET  /productos/:id - Obtener un producto',
      'POST /productos     - Crear producto',
      'PUT  /productos/:id - Actualizar producto',
      'DELETE /productos/:id - Eliminar producto'
    ]
  });
});

// Health check (verifica conexión con BD)
app.get('/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() as tiempo, current_database() as base');
    res.json({
      status: 'OK',
      api: 'activa',
      base_de_datos: 'conectada',
      servidor_db: process.env.DB_HOST,
      base: result.rows[0].base,
      tiempo_servidor: result.rows[0].tiempo
    });
  } catch (err) {
    res.status(500).json({
      status: 'ERROR',
      api: 'activa',
      base_de_datos: 'sin conexión',
      error: err.message
    });
  }
});

// GET todos los productos
app.get('/productos', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM productos ORDER BY id ASC');
    res.json({ total: rows.length, productos: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET producto por ID
app.get('/productos/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM productos WHERE id = $1', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST crear producto
app.post('/productos', async (req, res) => {
  const { nombre, descripcion, precio, stock } = req.body;
  if (!nombre || !precio) return res.status(400).json({ error: 'nombre y precio son requeridos' });
  try {
    const { rows } = await pool.query(
      'INSERT INTO productos (nombre, descripcion, precio, stock) VALUES ($1, $2, $3, $4) RETURNING *',
      [nombre, descripcion, precio, stock || 0]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT actualizar producto
app.put('/productos/:id', async (req, res) => {
  const { nombre, descripcion, precio, stock } = req.body;
  try {
    const { rows } = await pool.query(
      'UPDATE productos SET nombre=$1, descripcion=$2, precio=$3, stock=$4 WHERE id=$5 RETURNING *',
      [nombre, descripcion, precio, stock, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE eliminar producto
app.delete('/productos/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('DELETE FROM productos WHERE id=$1 RETURNING *', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ mensaje: 'Producto eliminado', producto: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
  initDB();
});
