import dotenv from "dotenv";
dotenv.config();

import sequelize from "../src/config/db.js";
import { Budget, Notification, Transaction } from "../src/models/index.js";

function dateFor(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

const month = new Date().toISOString().slice(0, 7);

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });

    await Transaction.bulkCreate([
      {
        title: "Monthly salary",
        amount: 55000,
        type: "income",
        category: "Salary",
        transactionDate: dateFor(12),
        note: "Primary income",
      },
      {
        title: "Freelance landing page",
        amount: 8500,
        type: "income",
        category: "Freelance",
        transactionDate: dateFor(7),
      },
      {
        title: "House rent",
        amount: 9000,
        type: "expense",
        category: "Housing",
        transactionDate: dateFor(10),
      },
      {
        title: "Groceries",
        amount: 2200,
        type: "expense",
        category: "Food",
        transactionDate: dateFor(9),
      },
      {
        title: "Internet bill",
        amount: 799,
        type: "expense",
        category: "Bills",
        transactionDate: dateFor(8),
      },
      {
        title: "Fuel",
        amount: 1200,
        type: "expense",
        category: "Transport",
        transactionDate: dateFor(6),
      },
      {
        title: "Dinner",
        amount: 650,
        type: "expense",
        category: "Food",
        transactionDate: dateFor(5),
      },
      {
        title: "Course subscription",
        amount: 1499,
        type: "expense",
        category: "Education",
        transactionDate: dateFor(4),
      },
      {
        title: "Lunch",
        amount: 340,
        type: "expense",
        category: "Food",
        transactionDate: dateFor(3),
      },
    ]);

    await Budget.bulkCreate([
      { category: "Food", month, limitAmount: 6000 },
      { category: "Transport", month, limitAmount: 3500 },
      { category: "Education", month, limitAmount: 4000 },
      { category: "Bills", month, limitAmount: 3000 },
    ]);

    await Notification.create({
      kind: "success",
      title: "Welcome to LedgerIQ",
      message:
        "Your dashboard is ready. Add a transaction to see live insights.",
    });

    console.log("Seed completed successfully.");
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

seed();
