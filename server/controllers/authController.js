import bcrypt from 'bcryptjs';
import { db } from '../config/database.js';

const publicUser = ({ id, name, email }) => ({ id, name, email });

const startSession = (req, userId) => new Promise((resolve, reject) => {
  req.session.regenerate((err) => {
    if (err) return reject(err);
    req.session.userId = userId;
    req.session.save((saveErr) => (saveErr ? reject(saveErr) : resolve()));
  });
});

export async function register(req, res, next) {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({ message: 'Имя должно содержать от 2 до 100 символов' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Введите корректный email' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Пароль должен содержать не менее 8 символов' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );

    await startSession(req, result.insertId);
    res.status(201).json({ user: { id: result.insertId, name, email } });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Пользователь с таким email уже существует' });
    }
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const [rows] = await db.execute(
      'SELECT id, name, email, password_hash FROM users WHERE email = ?',
      [email]
    );
    const user = rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Неверный email или пароль' });
    }

    await startSession(req, user.id);
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res, next) {
  try {
    if (!req.session.userId) return res.status(401).json({ message: 'Не выполнен вход' });

    const [rows] = await db.execute('SELECT id, name, email FROM users WHERE id = ?', [req.session.userId]);
    if (!rows.length) {
      return req.session.destroy(() => res.status(401).json({ message: 'Пользователь не найден' }));
    }

    res.json({ user: publicUser(rows[0]) });
  } catch (error) {
    next(error);
  }
}

export function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('todo.sid');
    res.status(204).end();
  });
}
