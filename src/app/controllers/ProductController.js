import * as Yup from 'yup';
import Product from '../models/Products';
import Category from '../models/Category';
import User from '../models/User';

class ProductController {
  async store(request, response) {
    const schema = Yup.object({
      name: Yup.string().required(),
      price: Yup.string().required(),
      category_id: Yup.number().required(),
      offer: Yup.boolean(),
    });

    try {
      await schema.validate(request.body, { abortEarly: false });
    } catch (err) {
      return response.status(400).json({ erro: err.errors });
    }

    const { admin: isAdmin } = await User.findByPk(request.userId);
    
        if (!isAdmin) {
          return response.status(401).json();
        }

    const { filename: path } = request.file; // nome do arquivo enviado
    const { name, price, category_id, offer} = request.body;

    try {
      const product = await Product.create({
        name,
        price,
        category_id,
        path, // aqui agora está certo
        offer,
      });

      return response.status(201).json(product);
    } catch (err) {
      return response.status(500).json({ erro: 'Erro ao criar produto', detalhes: err.message });
    }
  }

  async update(request, response) {
    const schema = Yup.object({
      name: Yup.string(),
      price: Yup.string(),
      category_id: Yup.number(),
      offer: Yup.boolean(),
    });

    try {
      await schema.validate(request.body, { abortEarly: false });
    } catch (err) {
      return response.status(400).json({ erro: err.errors });
    }

    const { admin: isAdmin } = await User.findByPk(request.userId);
    
        if (!isAdmin) {
          return response.status(401).json();
        }

        const { id } = request.params;

        const findProduct = await Product.findByPk(id);

        if (!findProduct) {
          return response.status(404).json({ erro: 'Produto não encontrado' });
        }

        let path
    if (request.file) {
      path = request.file.filename; 
    }

    const { name, price, category_id, offer} = request.body;

      await Product.update({
        name,
        price,
        category_id,
        path, // aqui agora está certo
        offer,
      }, {
        where: { id },
      });

      return response.status(200).json();
    }

  async index(request, response) {
    const product = await Product.findAll({
      include: {
        model: Category,
        as: 'category',
        attributes: ['id', 'name'],
      }
    });

    return response.json(product)
  }
}

export default new ProductController();

