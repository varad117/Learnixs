import { DataTypes } from 'sequelize';
import { sequelize } from '../../db.js';

export const OTP = sequelize.define('OTP', {
  email: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING, allowNull: false },
  expires: { type: DataTypes.BIGINT, allowNull: false },
  verified: { type: DataTypes.BOOLEAN, defaultValue: false },
  otpToken: { type: DataTypes.STRING },
}, { timestamps: true });
