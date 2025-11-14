import { DataTypes } from "sequelize";
import { sequelize } from "../database.js";

const User = sequelize.define("User", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  otp: {
    type: DataTypes.STRING(6),
    allowNull: true,
  },
  otp_expiry: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  xp: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  subscription_status: {
    type: DataTypes.STRING(50),
    defaultValue: "free",
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  class: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  board: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  isPremium: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  premiumExpiry: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: "Users", // 👈 ensure Sequelize uses your existing table
  timestamps: false,  // 👈 disable createdAt/updatedAt since not in your table
});

export default User;
