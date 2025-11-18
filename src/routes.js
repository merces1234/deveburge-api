import { Router } from 'express';
import multer from 'multer';

import multerConfig from './config/multer.js';
import authMiddleware from './app/middlewares/auth.js';

import UserController from './app/controllers/UserController.js';
import SessionController from './app/controllers/SessionController.js';
import ProductController from './app/controllers/ProductController.js';
import CategoryController from './app/controllers/CategoryController.js';
import OrderController from './app/controllers/OrderController.js';
import CreatePaymentIntentController from './app/controllers/stripe/CreatePaymentIntentController.js';


const routes = Router();
const upload = multer(multerConfig);

// Rotas públicas (não precisam de token)
routes.post('/users', UserController.store);

routes.post('/sessions', SessionController.store);

// Middleware de autenticação (tudo abaixo precisa de token)
routes.use(authMiddleware);

// Rotas privadas
routes.post('/products',upload.single('file'), ProductController.store);
routes.get('/products', ProductController.index);
routes.put('/products/:id',upload.single('file'), ProductController.update);

routes.post('/categories', upload.single('file'), CategoryController.store);
routes.get('/categories', CategoryController.index);
routes.put('/categories/:id',upload.single('file'), CategoryController.update);

routes.post('/orders', OrderController.store);
routes.get('/orders', OrderController.index);
routes.put('/orders/:id', OrderController.update);

routes.post("/create-payment-intent", CreatePaymentIntentController.store);

routes.post('/files', upload.single('file'), (req, res) => {
  return res.json({ file: req.file });
});

export default routes;
