const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ExternalSystemType = sequelize.define('ExternalSystemType', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  isAppLike: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
});

module.exports = ExternalSystemType;
