import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db.js';
import { badRequest, conflict, created, serverError } from '../utils/responses.js';


const router = Router();


const registerValidators = [
body('name').trim().notEmpty().isLength({ max: 100 }),
body('email').trim().isEmail().isLength({ max: 191 }),
body('password').isString().isLength({ min: 8, max: 72 })
];


router.post('/register', registerValidators, async (req, res) => {
const errors = validationResult(req);
if (!errors.isEmpty()) return badRequest(res, 'Invalid input');


const { name, email, password } = req.body;


try {
const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
if (rows.length > 0) return conflict(res, 'Email already registered');


const password_hash = await bcrypt.hash(password, 12);
const [result] = await pool.query(
'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
[name, email, password_hash]
);


const user = { id: result.insertId, name, email };
return created(res, { user });
} catch (err) {
return serverError(res, err);
}
});


const loginValidators = [
body('email').trim().isEmail(),
body('password').isString().isLength({ min: 8, max: 72 })
];


router.post('/login', loginValidators, async (req, res) => {
const errors = validationResult(req);
if (!errors.isEmpty()) return badRequest(res, 'Invalid credentials');


const { email, password } = req.body;
try {
const [rows] = await pool.query('SELECT id, name, email, password_hash FROM users WHERE email = ?', [email]);
if (rows.length === 0) return badRequest(res, 'Invalid email or password');


const user = rows[0];
const match = await bcrypt.compare(password, user.password_hash);
if (!match) return badRequest(res, 'Invalid email or password');


const token = jwt.sign(
{ sub: user.id, email: user.email, name: user.name },
process.env.JWT_SECRET,
{ expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
);

return res.status(200).json({
token,
user: { id: user.id, name: user.name, email: user.email }
});
} catch (err) {
return serverError(res, err);
}
});


export default router;