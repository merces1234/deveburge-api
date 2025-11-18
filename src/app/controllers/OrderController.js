import * as Yup from 'yup';
import Order from '../schemas/Order.js';
import Product from '../models/Products.js';
import Category from '../models/Category.js';
import User from '../models/User.js';

class OrderController {
    async store(request, response) {
  const schema = Yup.object({
    products: Yup.array()
      .of(
        Yup.object({
          id: Yup.number().required(),
          quantity: Yup.number().required().min(1),
        })
      )
      .required(),
  });

  try {
    await schema.validate(request.body, { abortEarly: false });
  } catch (err) {
    return response.status(400).json({ error: err.errors });
  }

  const { products } = request.body;

  const productIds = products.map((product) => product.id);

  const findProducts = await Product.findAll({
    where: { id: productIds },
    include: [
      {
        model: Category,
        as: 'category',
        attributes: ['name'],
      },
    ],
  });

  const formattedProducts = findProducts.map((product) => {
    const productIndex = products.findIndex((item) => item.id === product.id);

    return {
      id: product.id,
      name: product.name,
      category: product.category.name,
      price: product.price,
      url: product.url,
      quantity: products[productIndex].quantity,
    };
  });

  const order = {
    userId: {
      id: request.userId,
      name: request.userName,
    },
    products: formattedProducts,
    status: "Pedido Realizado", 
    createdAt: new Date(),     
  };

  const createdOrder = await Order.create(order);

  return response.status(201).json(createdOrder);
}


    async index(request, response) {
        const orders = await Order.find();
        
        return response.json(orders);
    }

    async update(request, response) {
        const schema = Yup.object({
            status: Yup.string().required(),
        });

        try {
            await schema.validate(request.body, { abortEarly: false });
        } catch (err) {
            return response.status(400).json({ error: err.errors });
        }

        const { admin: isAdmin } = await User.findByPk(request.userId);
        
            if (!isAdmin) {
              return response.status(401).json();
            }

        const { id } = request.params;
        const { status } = request.body;
        
        try {
        await Order.updateOne({ _id: id }, { status });
        } catch  {
            return response.status(400).json({ error: 'Pedido Não Encontrado' });
        }
        return response.json({ message: 'Status updated successfully' });
    }
}

export default new OrderController();