import { Op, fn, col, literal } from "sequelize";
import { Budget, Transaction } from "../models/index.js";
import { currentMonth, monthRange } from "../utils/date.js";

export async function getSummary(req, res) {
  const month = req.query.month || currentMonth();
  const { start, endExclusive } = monthRange(month);

  const totals = await Transaction.findAll({
    where: {
      transactionDate: {
        [Op.gte]: start,
        [Op.lt]: endExclusive,
      },
    },
    attributes: [
      "type",
      [fn("COALESCE", fn("SUM", col("amount")), 0), "total"],
    ],
    group: ["type"],
    raw: true,
  });

  const income = Number(
    totals.find((item) => item.type === "income")?.total || 0
  );
  const expense = Number(
    totals.find((item) => item.type === "expense")?.total || 0
  );
  const balance = income - expense;

  const budgets = await Budget.findAll({ where: { month }, raw: true });
  let remainingBudget = 0;

  for (const budget of budgets) {
    const spent = await Transaction.sum("amount", {
      where: {
        type: "expense",
        category: budget.category,
        transactionDate: {
          [Op.gte]: start,
          [Op.lt]: endExclusive,
        },
      },
    });

    remainingBudget += Math.max(
      Number(budget.limitAmount) - Number(spent || 0),
      0
    );
  }

  const safeToSpend = Math.max(balance - remainingBudget, 0);
  const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;

  res.json({
    success: true,
    data: {
      month,
      income,
      expense,
      balance,
      remainingBudget,
      safeToSpend,
      savingsRate,
    },
  });
}

export async function getCategoryBreakdown(req, res) {
  const month = req.query.month || currentMonth();
  const { start, endExclusive } = monthRange(month);

  const rows = await Transaction.findAll({
    where: {
      type: "expense",
      transactionDate: {
        [Op.gte]: start,
        [Op.lt]: endExclusive,
      },
    },
    attributes: [
      "category",
      [fn("SUM", col("amount")), "total"],
      [fn("COUNT", col("id")), "count"],
    ],
    group: ["category"],
    order: [[literal("total"), "DESC"]],
    raw: true,
  });

  res.json({
    success: true,
    data: rows.map((row) => ({
      category: row.category,
      total: Number(row.total),
      count: Number(row.count),
    })),
  });
}

export async function getTrends(req, res) {
  const months = Math.min(Math.max(Number(req.query.months) || 6, 1), 12);
  const end = new Date();
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() + 1);

  const start = new Date(end);
  start.setUTCMonth(start.getUTCMonth() - months);

  const rows = await Transaction.findAll({
    where: {
      transactionDate: {
        [Op.gte]: start.toISOString().slice(0, 10),
        [Op.lt]: end.toISOString().slice(0, 10),
      },
    },
    attributes: [
      [fn("DATE_FORMAT", col("transaction_date"), "%Y-%m"), "month"],
      "type",
      [fn("SUM", col("amount")), "total"],
    ],
    group: [literal("month"), "type"],
    order: [[literal("month"), "ASC"]],
    raw: true,
  });

  const map = new Map();

  for (let i = 0; i < months; i += 1) {
    const date = new Date(start);
    date.setUTCMonth(start.getUTCMonth() + i);
    const key = date.toISOString().slice(0, 7);
    map.set(key, { month: key, income: 0, expense: 0 });
  }

  for (const row of rows) {
    const item = map.get(row.month);
    if (item) item[row.type] = Number(row.total);
  }

  res.json({ success: true, data: Array.from(map.values()) });
}
