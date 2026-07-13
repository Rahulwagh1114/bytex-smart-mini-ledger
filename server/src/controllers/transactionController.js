import { Op } from "sequelize";
import { Transaction } from "../models/index.js";
import { evaluateTransactionInsights } from "../services/insightService.js";

export async function listTransactions(req, res) {
  const {
    page = "1",
    limit = "10",
    type,
    category,
    search,
    from,
    to,
  } = req.query;

  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
  const where = {};

  if (type && ["income", "expense"].includes(type)) where.type = type;
  if (category) where.category = category;

  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { category: { [Op.like]: `%${search}%` } },
      { note: { [Op.like]: `%${search}%` } },
    ];
  }

  if (from || to) {
    where.transactionDate = {};
    if (from) where.transactionDate[Op.gte] = from;
    if (to) where.transactionDate[Op.lte] = to;
  }

  const { rows, count } = await Transaction.findAndCountAll({
    where,
    order: [
      ["transactionDate", "DESC"],
      ["createdAt", "DESC"],
    ],
    limit: safeLimit,
    offset: (safePage - 1) * safeLimit,
  });

  res.json({
    success: true,
    data: rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: count,
      totalPages: Math.max(Math.ceil(count / safeLimit), 1),
    },
  });
}

export async function createTransaction(req, res) {
  const transaction = await Transaction.create(req.body);
  await evaluateTransactionInsights(transaction);
  res.status(201).json({ success: true, data: transaction });
}

export async function updateTransaction(req, res) {
  const transaction = await Transaction.findByPk(req.params.id);
  if (!transaction) {
    const error = new Error("Transaction not found");
    error.statusCode = 404;
    throw error;
  }

  await transaction.update(req.body);
  res.json({ success: true, data: transaction });
}

export async function deleteTransaction(req, res) {
  const transaction = await Transaction.findByPk(req.params.id);
  if (!transaction) {
    const error = new Error("Transaction not found");
    error.statusCode = 404;
    throw error;
  }

  await transaction.destroy();
  res.status(204).send();
}
