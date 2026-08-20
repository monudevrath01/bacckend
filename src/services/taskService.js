import Task from '../models/Task.js';
import { isDbConnected } from '../db/database.js';
import { randomUUID } from 'crypto';


const memoryTasks = [];

export async function clearTasks() {
  if (isDbConnected()) {
    await Task.deleteMany({});
  }
  memoryTasks.length = 0;
}


const priorityWeightMap = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1
};

export async function createTask(taskData) {
  if (isDbConnected()) {
    const newTask = new Task({
      title: taskData.title,
      priority: taskData.priority,
      status: taskData.status || 'pending',
      due_date: taskData.due_date || null,
      estimated_hours: taskData.estimated_hours,
      created_at: new Date().toISOString()
    });

    await newTask.save();
    return newTask.toJSON();
  }


  const newTask = {
    id: randomUUID(),
    title: taskData.title,
    priority: taskData.priority,
    priorityWeight: priorityWeightMap[taskData.priority] || 1,
    status: taskData.status || 'pending',
    due_date: taskData.due_date || null,
    estimated_hours: taskData.estimated_hours,
    created_at: new Date().toISOString()
  };

  memoryTasks.push(newTask);
  const { priorityWeight, ...result } = newTask;
  return result;
}

export async function getAllTasks(statusFilter) {
  if (isDbConnected()) {
    const query = statusFilter ? { status: statusFilter } : {};
    const tasks = await Task.find(query).sort({ created_at: -1 });
    return tasks.map((task) => task.toJSON());
  }

  // Fallback to In-Memory
  let tasks = memoryTasks;
  if (statusFilter) {
    tasks = tasks.filter((t) => t.status === statusFilter);
  }
  tasks = [...tasks].sort((a, b) => b.created_at.localeCompare(a.created_at));

  return tasks.map(({ priorityWeight, ...t }) => t);
}

export async function getTaskById(id) {
  if (isDbConnected()) {
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return null;
    }
    const task = await Task.findById(id);
    return task ? task.toJSON() : null;
  }

  // Fallback to In-Memory
  const task = memoryTasks.find((t) => t.id === id);
  if (!task) return null;
  const { priorityWeight, ...result } = task;
  return result;
}

export async function updateTaskStatus(id, status) {
  if (isDbConnected()) {
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return null;
    }
    const updatedTask = await Task.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );
    return updatedTask ? updatedTask.toJSON() : null;
  }

  // Fallback to In-Memory
  const index = memoryTasks.findIndex((t) => t.id === id);
  if (index === -1) return null;
  memoryTasks[index].status = status;
  const { priorityWeight, ...result } = memoryTasks[index];
  return result;
}

export async function deleteTask(id) {
  if (isDbConnected()) {
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return false;
    }
    const deletedTask = await Task.findByIdAndDelete(id);
    return !!deletedTask;
  }

  // Fallback to In-Memory
  const index = memoryTasks.findIndex((t) => t.id === id);
  if (index === -1) return false;
  memoryTasks.splice(index, 1);
  return true;
}

export async function getNextRecommendedTask() {
  let pendingTasks = [];

  if (isDbConnected()) {
    pendingTasks = await Task.find({ status: 'pending' });
    if (pendingTasks.length === 0) {
      return null;
    }
    pendingTasks = pendingTasks.map((t) => t.toObject());
  } else {
    pendingTasks = memoryTasks
      .filter((t) => t.status === 'pending')
      .map((t) => ({ ...t }));
    if (pendingTasks.length === 0) {
      return null;
    }
  }

  pendingTasks.sort((a, b) => {
    const weightA = a.priorityWeight || priorityWeightMap[a.priority] || 1;
    const weightB = b.priorityWeight || priorityWeightMap[b.priority] || 1;

    // 1. Priority Weight (Descending)
    if (weightB !== weightA) {
      return weightB - weightA;
    }

    // 2. Due Date Presence (Has due date comes first)
    const hasDueDateA = a.due_date ? 0 : 1;
    const hasDueDateB = b.due_date ? 0 : 1;
    if (hasDueDateA !== hasDueDateB) {
      return hasDueDateA - hasDueDateB;
    }

    // 3. Due Date (Ascending)
    if (a.due_date && b.due_date && a.due_date !== b.due_date) {
      return a.due_date.localeCompare(b.due_date);
    }

    // 4. Created At (Ascending)
    if (a.created_at && b.created_at && a.created_at !== b.created_at) {
      return a.created_at.localeCompare(b.created_at);
    }

    // 5. ID (Ascending tie breaker)
    return String(a.id).localeCompare(String(b.id));
  });

  const topTask = pendingTasks[0];
  const { priorityWeight, _id, __v, ...result } = topTask;
  return result;
}
