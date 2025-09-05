import jwt from 'jsonwebtoken';
import { unauthorized } from '../utils/responses.js';


export function authenticate(req, res, next) {
const authHeader = req.headers['authorization'];
if (!authHeader || !authHeader.startsWith('Bearer ')) {
return unauthorized(res, 'Missing or invalid Authorization header');
}
const token = authHeader.split(' ')[1];
try {
const payload = jwt.verify(token, process.env.JWT_SECRET);
req.user = { id: payload.sub, email: payload.email, name: payload.name };
return next();
} catch (err) {
return unauthorized(res, 'Invalid or expired token');
}
}