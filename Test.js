// models/Test.js
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import User from "./User.js";

const Test = sequelize.define("Test", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  testType: {  // "weekly", "monthly", "custom"
    type: DataTypes.STRING,
    allowNull: false,
  },
  className: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  subject: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  chapter: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  medium: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  difficulty: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  numQuestions: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: "tests",
  timestamps: true,
});

User.hasMany(Test, { foreignKey: "userId" });
Test.belongsTo(User, { foreignKey: "userId" });

export default Test;
