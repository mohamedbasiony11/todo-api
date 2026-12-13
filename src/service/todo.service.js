import db from "../../db.js";

const collection = "todo";
const ID_PATTERN = /^[0-9a-fA-F]{24}$/;

const todoObjectId = (id) => {
  if (typeof id !== "string" || !ID_PATTERN.test(id)) {
    throw new Error(
      "invalid todo id: it must be a 24-character hexadecimal string",
      {
        cause: 400,
      },
    );
  }
  return db.getprimarykeys(id);
};

const userObjectId = (userId) => {
  if (typeof userId !== "string" || !ID_PATTERN.test(userId)) {
    throw new Error(
      "unauthorized: the token does not contain a valid user id",
      {
        cause: 401,
      },
    );
  }
  return db.getprimarykeys(userId);
};

export const createtodo = async (data, userId) => {
  const todo = {
    ...data,
    userId: userObjectId(userId),
    completed: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const result = await db.getdb().collection(collection).insertOne(todo);
  return { result, document: { _id: result.insertedId, ...todo } };
};

export const gettodos = async (userId, page, limit, completed) => {
  const filter = { userId: db.getprimarykeys(userId) };
  if (completed !== undefined) filter.completed = completed;
  const todocollection = db.getdb().collection(collection);
  const [todos, total] = await Promise.all([
    todocollection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    todocollection.countDocuments(filter), // عدد todos اليوزر كلها
  ]);
  return {
    data: todos,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit), // ceil = تقريب لفوق
    },
  };
};

export const gettodobyid = async (id, userId) => {
  const todo = await db
    .getdb()
    .collection(collection)
    .findOne({ _id: todoObjectId(id), userId: userObjectId(userId) });

  if (!todo) {
    throw new Error("todo not found", { cause: 404 });
  }
  return todo;
};

export const edittodo = async (id, data, userId) => {
  const result = await db
    .getdb()
    .collection(collection)
    .findOneAndUpdate(
      { _id: todoObjectId(id), userId: userObjectId(userId) },
      { $set: { ...data, updatedAt: new Date() } },
      { returnDocument: "after" },
    );

  if (!result) {
    throw new Error("todo not found", { cause: 404 });
  }
  return result;
};

export const deletetodo = async (id, userId) => {
  const result = await db
    .getdb()
    .collection(collection)
    .findOneAndDelete({ _id: todoObjectId(id), userId: userObjectId(userId) });

  if (!result) {
    throw new Error("todo not found", { cause: 404 });
  }
  return result;
};
