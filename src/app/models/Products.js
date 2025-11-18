import Sequelize, { Model } from 'sequelize';

class Product extends Model {
  static init(sequelize) {
    super.init(
      {
        id: {
          type: Sequelize.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: Sequelize.STRING,
          allowNull: false, // 🔹 garante que não pode ser nulo
        },
        category_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
        },
        price: {
          type: Sequelize.FLOAT, // 🔹 use FLOAT em vez de INTEGER (preço pode ter centavos)
          allowNull: false,
        },
        path: {
          type: Sequelize.STRING,
          allowNull: true, // arquivo pode ser opcional
        },
        offer: {
          type: Sequelize.BOOLEAN,
        },
        url: {
          type: Sequelize.VIRTUAL,
          get() {
            return this.path
              ? `http://localhost:3001/product-file/${this.path}`
              : null;
          },
        },
      },
      {
        sequelize,
        tableName: 'products', // 🔹 garante que vai na tabela certa
      }
    );

    return this;
  }

  static associate(models) {
    this.belongsTo(models.Category, {
      foreignKey: 'category_id',
      as: 'category',
    });
  }
}

export default Product;
