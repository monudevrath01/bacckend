import * as taskService from '../services/taskService.js';

export async function createTask(req, res) {
  try {
    const newTask = await taskService.createTask(req.body);
    return res.status(201).json(newTask);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create task', message: error.message });
  }
}

export async function getTasks(req, res) {
  try {
    const { status } = req.query;
    const tasks = await taskService.getAllTasks(status);
    return res.status(200).json(tasks);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch tasks', message: error.message });
  }
}

export async function updateTaskStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updated = await taskService.updateTaskStatus(id, status);

    if (!updated) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update task', message: error.message });
  }
}

export async function deleteTask(req, res) {
  try {
    const { id } = req.params;
    const deleted = await taskService.deleteTask(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete task', message: error.message });
  }
}

export async function getNextTask(req, res) {
  try {
    const recommended = await taskService.getNextRecommendedTask();

    if (!recommended) {
      return res.status(404).json({ message: 'No pending tasks available' });
    }

    return res.status(200).json(recommended);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch next task', message: error.message });
  }
}
