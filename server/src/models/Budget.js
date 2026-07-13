import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Budget = sequelize.define(
  "Budget",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    category: {
      type: DataTypes.STRING(60),
      allowNull: false,
    },
    month: {
      type: DataTypes.STRING(7),
      allowNull: false,
      comment: "YYYY-MM",
    },
    limitAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: { min: 0.01 },
    },
  },
  {
    indexes: [
      {
        unique: true,
        fields: ["category", "month"],
        name: "budgets_category_month_unique",
      },
    ],
  }
);

export default Budget;
