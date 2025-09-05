import { Router } from 'express';
import pool from '../db.js';
import { authenticate } from '../middleware/auth.js';
import { ok, serverError } from '../utils/responses.js';


const router = Router();


router.get('/me', authenticate, async (req, res) => {
try {
const [rows] = await pool.query('SELECT id, name, email, created_at, updated_at FROM users WHERE id = ?', [req.user.id]);
if (rows.length === 0) return ok(res, null);
return ok(res, rows[0]);
} catch (err) {
return serverError(res, err);
}
});


export default router;