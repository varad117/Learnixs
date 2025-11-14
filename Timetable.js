import { DataTypes } from "sequelize";
import sequelize from "../config/db.js"; // your Sequelize instance

const Timetable = sequelize.define("Timetable", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.STRING(36), // same as User id type
    allowNull: false
  },
  timetableHtml: {
    type: DataTypes.TEXT("long"), // store large HTML content
    allowNull: false
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  freezeTableName: true
});

export default Timetable;
