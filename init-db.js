const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDB() {
  try {
    const connection = await mysql.createConnection({
      host: 'mysql-13f42dae-invitaciones.c.aivencloud.com',
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'defaultdb',
      port: 20915,
      ssl: { rejectUnauthorized: false }
    });

    console.log('Conectado a Aiven exitosamente...');

    // 1. Borramos la tabla vieja que tiene las columnas incorrectas
    await connection.query('DROP TABLE IF EXISTS invitados;');
    console.log('Tabla vieja eliminada...');

    // 2. Creamos la nueva tabla unificando tu diseño y el backend
    const createTableQuery = `
      CREATE TABLE invitados (
          id INT AUTO_INCREMENT PRIMARY KEY,
          codigo VARCHAR(100) UNIQUE NOT NULL,
          nombre VARCHAR(255) NOT NULL,
          adultos INT DEFAULT 0,
          ninos INT DEFAULT 0,
          total INT DEFAULT 0,
          confirmado BOOLEAN DEFAULT FALSE,
          asistira VARCHAR(10) DEFAULT 'pendiente',
          mensaje TEXT,
          fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    await connection.query(createTableQuery);
    console.log('¡Tabla "invitados" RE-CREADA con las columnas exactas!');
    await connection.end();

  } catch (error) {
    console.error('Detalle del error:', error);
  }
}

initDB();