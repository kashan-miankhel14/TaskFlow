import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db.js';

class Member extends Model {}

Member.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    role: {
      type: DataTypes.ENUM('creator', 'member'),
      allowNull: false,
      defaultValue: 'member'
    },
    inviteStatus: {
      type: DataTypes.ENUM('pending', 'accepted'),
      allowNull: false,
      defaultValue: 'accepted'
    }
  },
  {
    sequelize,
    modelName: 'Member'
  }
);

export default Member;
