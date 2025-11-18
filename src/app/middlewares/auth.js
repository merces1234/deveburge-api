import jwt from 'jsonwebtoken';
import authConfig from '../../config/auth.js';
import { request } from 'express';

export default (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Token not provided' });
  }

  const [, token] = authHeader.split(' ');

  try {
    const decoded = jwt.verify(token, authConfig.secret);
    req.userId = decoded.id;
    request.userName = decoded.name;

    return next();
  } catch {
    return res.status(401).json({ error: 'Token invalid' });
  }
};

