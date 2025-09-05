export const ok = (res, data) => res.status(200).json(data);
export const created = (res, data) => res.status(201).json(data);
export const badRequest = (res, message) => res.status(400).json({ message });
export const unauthorized = (res, message = 'Unauthorized') => res.status(401).json({ message });
export const conflict = (res, message) => res.status(409).json({ message });
export const serverError = (res, error) => {
console.error(error);
return res.status(500).json({ message: 'Internal server error' });
};