import Sequelize, { Model } from 'sequelize';

class Category extends Model {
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
          allowNull: false,
        },
        path: {
          type: Sequelize.STRING,
        },
        url: {
          type: Sequelize.VIRTUAL,
          get() {
            return this.path
              ? `http://localhost:3001/category-file/${this.path}`
              : null;
          },
        },
      },
      {
        sequelize,
        tableName: 'categories',
        timestamps: true, // <---- Isso garante createdAt e updatedAt
      }
    );

    return this;
  }
}

export default Category;