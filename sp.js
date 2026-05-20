const express = require('express');
const sql = require('mssql/msnodesqlv8'); // Використовуємо драйвер для Windows Authentication

const app = express();
app.use(express.json());

// Конфігурація підключення як у твоєму прикладі + дані зі скріншоту
const dbConfig = {
    connectionString: 'Driver={ODBC Driver 17 for SQL Server};Server=.;Database=SportsSchool;Trusted_Connection=yes;'
};

const pool = new sql.ConnectionPool(dbConfig);
const poolConnect = pool.connect();

poolConnect.then(() => {
    console.log('Успішно підключено до бази даних SportsSchool через Windows Authentication!');
}).catch(err => {
    console.error('Помилка підключення:', err.message);
});

// ==========================================
// CRUD операції для таблиці Athletes
// ==========================================

// GET - Отримання всіх спортсменів
app.get('/athletes', async (req, res) => {
    try {
        await poolConnect;
        let result = await pool.request().query('SELECT * FROM Athletes where athlete_id in (2, 3, 10)');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send("Помилка БД: " + err.message);
    }
});

// POST - Додавання спортсмена
app.post('/athletes', async (req, res) => {
    const { full_name, birth_date, group_id } = req.body;
    try {
        await poolConnect;
        await pool.request().query(`INSERT INTO Athletes (full_name, birth_date, group_id) VALUES (N'${full_name}', '${birth_date}', ${group_id})`);
        res.json({ message: 'Спортсмена успішно додано!' });
    } catch (err) {
        res.status(500).send("Помилка БД: " + err.message);
    }
});

// PUT - Оновлення даних спортсмена
app.put('/athletes/:id', async (req, res) => {
    const { id } = req.params;
    const { full_name, group_id } = req.body;
    try {
        await poolConnect;
        await pool.request().query(`UPDATE Athletes SET full_name = N'${full_name}', group_id = ${group_id} WHERE athlete_id = ${id}`);
        res.json({ message: 'Дані спортсмена оновлено!' });
    } catch (err) {
        res.status(500).send("Помилка БД: " + err.message);
    }
});

// DELETE - Видалення спортсмена
app.delete('/athletes/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await poolConnect;
        // Видаляємо пов'язані медичні картки, щоб не було конфлікту (помилки, яку ми бачили)
        await pool.request().query(`DELETE FROM MedicalCards WHERE athlete_id = ${id}`);
        // Видаляємо самого спортсмена
        await pool.request().query(`DELETE FROM Athletes WHERE athlete_id = ${id}`);

        res.json({ message: 'Спортсмена успішно видалено!' });
    } catch (err) {
        res.status(500).send("Помилка БД: " + err.message);
    }
});

app.listen(3000, () => {
    console.log('Сервер запущено на порту 3000');
    console.log('Чекаємо на підключення до бази SportsSchool...');
});