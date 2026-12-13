import { Router } from "express";
import todoschema from "../validation/todoschema/todoschema.js";
import validate from "../validation/validate.js";
import auth from "../middlewares/auth.js";
import {
  createtodo,
  deletetodo,
  edittodo,
  gettodobyid,
  gettodos,
} from "../service/todo.service.js";
import paginationschema from "../schema/pagination.schema.js";
import updatetodoschema from "../validation/todoschema/updatetodo.schema.js";

const router = Router();

router.use(auth);

router.post("/", validate(todoschema), async (req, res, next) => {
  try {
    const data = await createtodo(req.body, req.user.id);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
});

router.get("/", validate(paginationschema, "query"), async (req, res, next) => {
  try {
    const { page, limit, completed } = req.validatedQuery;
    const todos = await gettodos(req.user.id, page, limit,completed );
    res.status(200).json(todos);
  } catch (error) {
    next(error);
  }
});

// get a single todo (only if it belongs to the logged-in user)
router.get("/:id", async (req, res, next) => {
  try {
    const todo = await gettodobyid(req.params.id, req.user.id);
    res.status(200).json(todo);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", validate(updatetodoschema), async (req, res, next) => {
  try {
    const updated = await edittodo(req.params.id, req.body, req.user.id);
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await deletetodo(req.params.id, req.user.id);
    res.status(200).json({ message: "todo was deleted successfully" });
  } catch (error) {
    next(error);
  }
});

export default router;
