const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ExternalSystemProduct = sequelize.define('ExternalSystemProduct', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  typeId: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  indexes: [
    { unique: true, fields: ['typeId', 'name'] }
  ]
});

module.exports = ExternalSystemProduct;
