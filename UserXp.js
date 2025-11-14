import { DataTypes } from "sequelize";
import sequelize from "../database.js";
import User from "./User.js"; // import User model

const UserXp = sequelize.define("UserXp", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: {
    type: DataTypes.UUID,            // same as User.id
    allowNull: false,
    unique: true,
    references: { model: User, key: "id" }, // FK to Users.id
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  },
  xp: { type: DataTypes.BIGINT, defaultValue: 0 },
  level: { type: DataTypes.INTEGER, defaultValue: 1 },
  lastXpAt: { type: DataTypes.DATE },
  consecDays: { type: DataTypes.INTEGER, defaultValue: 0 },
}, {
  tableName: "UserXps"
});

// Define associations
User.hasOne(UserXp, { foreignKey: "userId" });
UserXp.belongsTo(User, { foreignKey: "userId" });

export default UserXp;
