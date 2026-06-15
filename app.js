const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const PORT = 3000;

app.use(express.json());

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'root1234',
    database: 'blog_unir',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

pool.getConnection()
    .then(() => console.log('✅ Conectado con éxito a tu base de datos MySQL local'))
    .catch(err => console.error('❌ Error crítico al conectar a la base de datos:', err));



app.get('/api/autores', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM autores');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/autores', async (req, res) => {
    const { nombre, email, imagen } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO autores (nombre, email, imagen) VALUES (?, ?, ?)',
            [nombre, email, imagen]
        );
        res.status(201).json({ id: result.insertId, nombre, email, imagen });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/posts', async (req, res) => {
    try {
        const query = `
            SELECT p.*, a.nombre AS autor_nombre, a.email AS autor_email, a.imagen AS autor_imagen 
            FROM posts p 
            INNER JOIN autores a ON p.autor_id = a.id
        `;
        const [rows] = await pool.query(query);
        
        const respuesta = rows.map(row => ({
            id: row.id,
            titulo: row.titulo,
            descripcion: row.descripcion,
            fecha_creacion: row.fecha_creacion,
            categoria: row.categoria,
            autor: {
                id: row.autor_id,
                nombre: row.autor_nombre,
                email: row.autor_email,
                imagen: row.autor_imagen
            }
        }));
        
        res.json(respuesta);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/posts', async (req, res) => {
    const { titulo, descripcion, categoria, autor_id } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO posts (titulo, descripcion, categoria, autor_id) VALUES (?, ?, ?, ?)',
            [titulo, descripcion, categoria, Number(autor_id)]
        );
        res.status(201).json({ id: result.insertId, titulo, descripcion, categoria, autor_id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/posts/autor/:autorId', async (req, res) => {
    const idBuscar = Number(req.params.autorId);
    try {
        const [rows] = await pool.query('SELECT * FROM posts WHERE autor_id = ?', [idBuscar]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


app.listen(PORT, () => {
    console.log(`🚀 ¡Servidor funcionando con éxito en http://localhost:${PORT}!`);
});