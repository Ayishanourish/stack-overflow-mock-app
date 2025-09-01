const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();



app.use(bodyParser.json());
app.use(cors());
app.use(express.json());

const pool = new Pool({
    host: 'localhost',
    database: 'SOF' ,
    user: 'postgres',
    password: 'Ayisha',
    port:'5432'
});

// Create tables if they don't exist
//async function initializeDatabase() {
//    try {
//        await pool.query(`
//            CREATE TABLE IF NOT EXISTS Questions (
//                question_id SERIAL PRIMARY KEY,
//                title VARCHAR(255) NOT NULL,
//                body TEXT NOT NULL,
//                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//            )
//        `);

//        await pool.query(`
//            CREATE TABLE IF NOT EXISTS Answers (
//                answer_id SERIAL PRIMARY KEY,
//                question_id INTEGER REFERENCES Questions(question_id),
//                body TEXT NOT NULL,
//                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//            )
//        `);
//        console.log("Database tables initialized");
//    } catch (err) {
//        console.error("Error initializing database:", err);
//    }
//}

//initializeDatabase();

// Questions CRUD



// Get all questions
app.get('/api/questions', async (req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT q.*, COUNT(a.answer_id) as answer_count 
            FROM Questions q
            LEFT JOIN Answers a ON q.question_id = a.question_id
            GROUP BY q.question_id
            ORDER BY q.created_at DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// Get a single question with its answers
app.get('/api/questions/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const questionQuery = await pool.query('SELECT * FROM Questions WHERE question_id = $1', [id]);
        if (questionQuery.rows.length === 0) {
            return res.status(404).json({ error: 'Question not found' });
        }

        const answersQuery = await pool.query('SELECT * FROM Answers WHERE question_id = $1 ORDER BY created_at DESC', [id]);

        res.json({
            question: questionQuery.rows[0],
            answers: answersQuery.rows
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create a new question
app.post('/api/questions', async (req, res) => {
    const { title, body } = req.body;
    try {
        if (!title || !body) {
            return res.status(400).json({ error: "Title and body are required" });
        }

        const { rows } = await pool.query(
            'INSERT INTO Questions (title, body) VALUES ($1, $2) RETURNING *',
            [title, body]
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update a question
app.put('/api/questions/:id', async (req, res) => {
    const { id } = req.params;
    const { title, body } = req.body;
    try {
        const { rows } = await pool.query(
            'UPDATE Questions SET title = $1, body = $2, updated_at = CURRENT_TIMESTAMP WHERE question_id = $3 RETURNING *',
            [title, body, id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Question not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Delete a question (and its answers)
app.delete('/api/questions/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM Answers WHERE question_id = $1', [id]);
        const { rowCount } = await pool.query('DELETE FROM Questions WHERE question_id = $1', [id]);
        if (rowCount === 0) {
            return res.status(404).json({ error: 'Question not found' });
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Answers CRUD
// Create an answer
app.post('/api/questions/:id/answers', async (req, res) => {
    const { id } = req.params;
    const { body } = req.body;
    try {
        if (!body) {
            return res.status(400).json({ error: "Answer body is required" });
        }

        // Check if question exists
        const questionCheck = await pool.query('SELECT 1 FROM Questions WHERE question_id = $1', [id]);
        if (questionCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Question not found' });
        }

        const { rows } = await pool.query(
            'INSERT INTO Answers (question_id, body) VALUES ($1, $2) RETURNING *',
            [id, body]
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update an answer
app.put('/api/answers/:id', async (req, res) => {
    const { id } = req.params;
    const { body } = req.body;
    try {
        const { rows } = await pool.query(
            'UPDATE Answers SET body = $1, updated_at = CURRENT_TIMESTAMP WHERE answer_id = $2 RETURNING *',
            [body, id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Answer not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Delete an answer
app.delete('/api/answers/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { rowCount } = await pool.query('DELETE FROM Answers WHERE answer_id = $1', [id]);
        if (rowCount === 0) {
            return res.status(404).json({ error: 'Answer not found' });
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

const PORT = 8080;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

