import mongoose from "mongoose";
import TodosDao from "./Todos/dao";
export default function Lab6(app) {
  const dao = TodosDao();
  const getStatus = (req, res) => {
    const configured = Boolean(process.env.DATABASE_CONNECTION_STRING);
    const connected = mongoose.connection.readyState === 1;
    const status = {
      mongo: configured && connected,
      connected,
      database: connected ? mongoose.connection.name : null,
      connectionString: configured ? "configured" : "not set",
    };
    if (!configured) {
      status["note"] = "DATABASE_CONNECTION_STRING not set";
    }
    res.json(status);
  };
  const findTodos = async (req, res) => {
    const { completed } = req.query;
    if (completed !== undefined) {
      const todos = await dao.findTodosByCompleted(completed === "true");
      res.json(todos);
      return;
    }
    const todos = await dao.findAllTodos();
    res.json(todos);
  };
  const findTodoById = async (req, res) => {
    const todo = await dao.findTodoById(req.params.todoId);
    if (!todo) {
      res.status(404).json({ message: `Todo with ID ${req.params.todoId} not found` });
      return;
    }
    res.json(todo);
  };
  const createTodo = async (req, res) => {
    const todo = await dao.createTodo({
      title: req.body?.title || "New Todo",
      completed: Boolean(req.body?.completed),
    });
    res.json(todo);
  };
  const updateTodo = async (req, res) => {
    const { todoId } = req.params;
    await dao.updateTodo(todoId, req.body);
    const todo = await dao.findTodoById(todoId);
    if (!todo) {
      res.status(404).json({ message: `Todo with ID ${todoId} not found` });
      return;
    }
    res.json(todo);
  };
  const deleteTodo = async (req, res) => {
    const status = await dao.deleteTodo(req.params.todoId);
    res.json(status);
  };
  for (const base of ["/lab6", "/api/lab6"]) {
    app.get(`${base}/status`, getStatus);
    app.get(`${base}/todos`, findTodos);
    app.get(`${base}/todos/:todoId`, findTodoById);
    app.post(`${base}/todos`, createTodo);
    app.put(`${base}/todos/:todoId`, updateTodo);
    app.delete(`${base}/todos/:todoId`, deleteTodo);
  }
}