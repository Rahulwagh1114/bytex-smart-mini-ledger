import { Op } from "sequelize";
import { Budget, Notification, Transaction } from "../models/index.js";
import { monthRange } from "../utils/date.js";

function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function standardDeviation(values, average) {
  const variance =
    values.reduce((sum, value) => sum + (value - average) ** 2, 0) /
    values.length;
  return Math.sqrt(variance);
}

export async function evaluateTransactionInsights(transaction) {
  if (transaction.type !== "expense") return;

  const currentAmount = Number(transaction.amount);
  const transactionDate = new Date(`${transaction.transactionDate}T00:00:00Z`);
  const ninetyDaysAgo = new Date(transactionDate);
  ninetyDaysAgo.setUTCDate(ninetyDaysAgo.getUTCDate() - 90);

  const history = await Transaction.findAll({
    where: {
      id: { [Op.ne]: transaction.id },
      type: "expense",
      category: transaction.category,
      transactionDate: {
        [Op.gte]: ninetyDaysAgo.toISOString().slice(0, 10),
        [Op.lte]: transaction.transactionDate,
      },
    },
    attributes: ["amount"],
    order: [["transactionDate", "DESC"]],
    limit: 50,
  });

  const values = history.map((item) => Number(item.amount));

  if (values.length >= 3) {
    const average = mean(values);
    const deviation = standardDeviation(values, average);
    const threshold = Math.max(average * 1.5, average + deviation * 2);

    if (currentAmount > threshold) {
      const percentHigher = Math.round(((currentAmount - average) / average) * 100);
      await Notification.create({
        kind: "warning",
        title: "Spending Pulse alert",
        message: `${transaction.category} spending is ${percentHigher}% higher than your recent average of ₹${average.toFixed(
          0
        )}.`,
        metadata: {
          transactionId: transaction.id,
          category: transaction.category,
          average,
          amount: currentAmount,
        },
      });
    }
  }

  const month = transaction.transactionDate.slice(0, 7);
  const budget = await Budget.findOne({
    where: { category: transaction.category, month },
  });

  if (!budget) return;

  const { start, endExclusive } = monthRange(month);
  const totalExpense = await Transaction.sum("amount", {
    where: {
      type: "expense",
      category: transaction.category,
      transactionDate: {
        [Op.gte]: start,
        [Op.lt]: endExclusive,
      },
    },
  });

  const spent = Number(totalExpense || 0);
  const limit = Number(budget.limitAmount);
  const ratio = spent / limit;

  if (ratio >= 1) {
    await Notification.create({
      kind: "warning",
      title: "Budget exceeded",
      message: `You have spent ₹${spent.toFixed(0)} against the ₹${limit.toFixed(
        0
      )} ${transaction.category} budget.`,
      metadata: { category: transaction.category, month, spent, limit },
    });
  } else if (ratio >= 0.8) {
    await Notification.create({
      kind: "info",
      title: "Budget nearing limit",
      message: `${transaction.category} spending has reached ${Math.round(
        ratio * 100
      )}% of this month's budget.`,
      metadata: { category: transaction.category, month, spent, limit },
    });
  }
}
