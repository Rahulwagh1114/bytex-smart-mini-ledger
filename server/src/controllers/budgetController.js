import { Op } from "sequelize";
import { Budget, Transaction } from "../models/index.js";
import { currentMonth, monthRange } from "../utils/date.js";

export async function listBudgets(req, res) {
  const month = req.query.month || currentMonth();
  const budgets = await Budget.findAll({
    where: { month },
    order: [["category", "ASC"]],
    raw: true,
  });

  const { start, endExclusive } = monthRange(month);

  const data = await Promise.all(
    budgets.map(async (budget) => {
      const spent = Number(
        (await Transaction.sum("amount", {
          where: {
            type: "expense",
            category: budget.category,
            transactionDate: {
              [Op.gte]: start,
              [Op.lt]: endExclusive,
            },
          },
        })) || 0
      );

      const limit = Number(budget.limitAmount);
      return {
        ...budget,
        limitAmount: limit,
        spent,
        remaining: Math.max(limit - spent, 0),
        percentage: limit > 0 ? Math.round((spent / limit) * 100) : 0,
      };
    })
  );

  res.json({ success: true, data });
}

export async function createBudget(req, res) {
  const [budget, created] = await Budget.findOrCreate({
    where: {
      category: req.body.category,
      month: req.body.month,
    },
    defaults: req.body,
  });

  if (!created) {
    await budget.update({ limitAmount: req.body.limitAmount });
  }

  res.status(created ? 201 : 200).json({ success: true, data: budget });
}

export async function updateBudget(req, res) {
  const budget = await Budget.findByPk(req.params.id);
  if (!budget) {
    const error = new Error("Budget not found");
    error.statusCode = 404;
    throw error;
  }

  await budget.update(req.body);
  res.json({ success: true, data: budget });
}

export async function deleteBudget(req, res) {
  const budget = await Budget.findByPk(req.params.id);
  if (!budget) {
    const error = new Error("Budget not found");
    error.statusCode = 404;
    throw error;
  }

  await budget.destroy();
  res.status(204).send();
}
