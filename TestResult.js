// models/TestResult.js
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import User from "./User.js";
import Test from "./Test.js";

const TestResult = sequelize.define("TestResult", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  testId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  score: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  total: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  percentage: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  xpEarned: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  isCancelled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  tableName: "test_results",
  timestamps: true,
});

User.hasMany(TestResult, { foreignKey: "userId" });
TestResult.belongsTo(User, { foreignKey: "userId" });

Test.hasMany(TestResult, { foreignKey: "testId" });
TestResult.belongsTo(Test, { foreignKey: "testId" });

export default TestResult;
