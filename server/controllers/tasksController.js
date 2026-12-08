import { db } from '../config/database.js';

export async function getTasks(req, res, next) {
  try {
    const [tasks] = await db.query(
      'SELECT id, text, done, created_at FROM tasks WHERE user_id = ? ORDER BY id DESC',
      [req.session.userId]
    );

    res.json(tasks);
  } catch (error) {
    next(error);
  }
}

export async function createTask(req, res, next) {
  try {
    const { text, done = false } = req.body;

    if (typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        message: 'Название задачи обязательно',
      });
    }

    const [result] = await db.execute(
      'INSERT INTO tasks (text, done, user_id) VALUES (?, ?, ?)',
      [text.trim(), Boolean(done), req.session.userId]
    );

    const [tasks] = await db.execute(
      'SELECT id, text, done, created_at FROM tasks WHERE id = ? AND user_id = ?',
      [result.insertId, req.session.userId]
    );

    res.status(201).json(tasks[0]);
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Некорректный ID задачи' });
    }

    const fields = [];
    const values = [];

    if (req.body.text !== undefined) {
      if (typeof req.body.text !== 'string' || !req.body.text.trim()) {
        return res.status(400).json({ message: 'Название задачи обязательно' });
      }
      fields.push('text = ?');
      values.push(req.body.text.trim());
    }

    if (req.body.done !== undefined) {
      fields.push('done = ?');
      values.push(Boolean(req.body.done));
    }

    if (!fields.length) {
      return res.status(400).json({ message: 'Нет данных для обновления' });
    }

    values.push(id, req.session.userId);

    const [result] = await db.execute(
      `UPDATE tasks SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
      values
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Задача не найдена' });
    }

    const [rows] = await db.execute(
      'SELECT id, text, done, created_at FROM tasks WHERE id = ? AND user_id = ?',
      [id, req.session.userId]
    );

    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Некорректный ID задачи' });
    }

    const [result] = await db.execute(
      'DELETE FROM tasks WHERE id = ? AND user_id = ?',
      [id, req.session.userId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Задача не найдена' });
    }

    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
