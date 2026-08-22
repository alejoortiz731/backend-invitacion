const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Servir los archivos del frontend
app.use(express.static(path.join(__dirname, '../')));

// GET: Obtener todos los invitados (para admin.js)
app.get('/api/invitaciones', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM invitados ORDER BY id DESC');
        res.json(rows);
    } catch (error) {
        console.error('Error al obtener invitados:', error);
        res.status(500).json({ error: 'Error al obtener invitados' });
    }
});

// GET: Obtener un invitado por código (para invitacion.js)
app.get('/api/invitaciones/:codigo', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM invitados WHERE codigo = ?', [req.params.codigo]);
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Invitado no encontrado' });
        }
        
        res.json(rows[0]);
    } catch (error) {
        console.error('Error al buscar invitación:', error);
        res.status(500).json({ error: 'Error al buscar la invitación' });
    }
});

// POST: Crear nuevo invitado (para admin.js)
app.post('/api/invitaciones', async (req, res) => {
    const { codigo, nombre, adultos, ninos, total } = req.body;
    
    try {
        const [result] = await db.query(
            'INSERT INTO invitados (codigo, nombre, adultos, ninos, total) VALUES (?, ?, ?, ?, ?)',
            [codigo, nombre, adultos, ninos, total]
        );
        
        res.status(201).json({ id: result.insertId, codigo, nombre, adultos, ninos, total });
    } catch (error) {
        console.error('Error al guardar invitación:', error);
        res.status(500).json({ error: 'Error al guardar la invitación' });
    }
});

// DELETE: Eliminar un invitado por ID
app.delete('/api/invitaciones/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db.query('DELETE FROM invitados WHERE id = ?', [id]);
        if (result.affectedRows > 0) {
            res.json({ success: true, message: 'Invitado eliminado con éxito' });
        } else {
            res.status(404).json({ error: 'Invitado no encontrado' });
        }
    } catch (error) {
        console.error('Error al eliminar de MySQL:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Iniciar servidor (Siempre al final de todas las rutas)
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});