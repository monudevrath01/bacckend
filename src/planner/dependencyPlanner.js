
export function getExecutionOrder(tasks) {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return [];
  }


  const seenIds = new Set();
  for (const task of tasks) {
    if (seenIds.has(task.id)) {
      throw new Error(`Duplicate task ID found: ${task.id}`);
    }
    seenIds.add(task.id);
  }

  const inDegree = new Map();
  const dependents = new Map();

  for (const task of tasks) {
    inDegree.set(task.id, 0);
    dependents.set(task.id, []);
  }

  for (const task of tasks) {
    const dependencies = task.depends_on || [];

    for (const dep of dependencies) {
      if (dep === task.id) {
        throw new Error(`Task ${task.id} cannot depend on itself`);
      }
      if (!seenIds.has(dep)) {
        throw new Error(`Task ${task.id} depends on unknown task ${dep}`);
      }


      dependents.get(dep).push(task.id);
      inDegree.set(task.id, inDegree.get(task.id) + 1);
    }
  }


  const readyQueue = [];
  for (const [id, count] of inDegree.entries()) {
    if (count === 0) {
      readyQueue.push(id);
    }
  }


  readyQueue.sort();

  const executionOrder = [];

  while (readyQueue.length > 0) {
    const current = readyQueue.shift();
    executionOrder.push(current);

    const children = dependents.get(current) || [];
    const newlyReady = [];

    for (const child of children) {
      const newDegree = inDegree.get(child) - 1;
      inDegree.set(child, newDegree);
      if (newDegree === 0) {
        newlyReady.push(child);
      }
    }


    newlyReady.sort();
    readyQueue.push(...newlyReady);
  }

  if (executionOrder.length !== tasks.length) {
    throw new Error('Circular dependency detected');
  }

  return executionOrder;
}
