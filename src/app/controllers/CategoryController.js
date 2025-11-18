import * as Yup from 'yup';
import Category from '../models/Category.js';
import User from '../models/User.js';

class CategoryController {
  // Criar categoria
  async store(request, response) {
    const schema = Yup.object({
      name: Yup.string().required(),
    });

    try {
      await schema.validate(request.body, { abortEarly: false });
    } catch (err) {
      return response.status(400).json({ error: err.errors });
    }

    const { admin: isAdmin } = await User.findByPk(request.userId);

    if (!isAdmin) {
      return response.status(401).json({ error: 'Usuário não autorizado' });
    }

    const { filename: path } = request.file;
    const { name } = request.body;

    const categoryExists = await Category.findOne({
      where: { name },
    });

    if (categoryExists) {
      return response.status(400).json({ error: 'Category already exists' });
    }

    try {
      const category = await Category.create({
        name,
        path,
      });

      return response.status(201).json({
        id: category.id,
        name: category.name,
        path: category.path,
        url: category.url,
        createdAt: category.createdAt,
        updatedAt: category.updatedAt,
      });

    } catch (err) {
      return response.status(500).json({
        error: 'Erro ao criar categoria',
        detalhes: err.message,
      });
    }
  }

  async update(request, response) {
    const schema = Yup.object({
      name: Yup.string(),
    });

    try {
      await schema.validate(request.body, { abortEarly: false });
    } catch (err) {
      return response.status(400).json({ error: err.errors });
    }

    const { admin: isAdmin } = await User.findByPk(request.userId);

    if (!isAdmin) {
      return response.status(401).json({ error: 'Usuário não autorizado' });
    }

    const { id } = request.params;

    const categoryExists = await Category.findByPk(id);

    if (!categoryExists) {
      return response.status(400).json({ error: 'Make sure your category ID correct' });
    }

        let path
    if (request.file) {
      path = request.file.filename; 
    }

    const { name } = request.body;

    if (name) {
      const categoryNameExists = await Category.findOne({
      where: { name },
    });

    if (categoryNameExists && categoryNameExists.id !== +id) {
      return response.status(400).json({ error: 'Category already exists' });
    }
  }

    await Category.update(
      {
      name,
      path, // aqui agora está certo
    },
    {
      where: { 
        id
       },
    }
  );

      return response.status(201).json();
  }

  // Listar categorias
  async index(request, response) {
    try {
      const categories = await Category.findAll({
        attributes: ['id', 'name', 'path', 'url', 'createdAt', 'updatedAt'], // só traz id e name
      });

      return response.json(categories);
    } catch (err) {
      return response.status(500).json({
        error: 'Erro ao listar categorias',
        detalhes: err.message,
      });
    }
  }
}

export default new CategoryController();

