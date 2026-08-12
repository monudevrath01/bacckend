import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { getExecutionOrder } from '../src/planner/dependencyPlanner.js';

describe('Part A - Dependency Planner Tests', () => {

  test('1. Valid Graph: returns correct execution order', () => {
    const tasks = [
      { id: 'design', depends_on: [] },
      { id: 'api', depends_on: ['design'] },
      { id: 'ui', depends_on: ['design'] },
      { id: 'release', depends_on: ['api', 'ui'] }
    ];

    const order = getExecutionOrder(tasks);
    assert.deepEqual(order, ['design', 'api', 'ui', 'release']);
  });

  test('2. Independent Tasks: executes in deterministic order', () => {
    const tasks = [
      { id: 'taskC', depends_on: [] },
      { id: 'taskA', depends_on: [] },
      { id: 'taskB', depends_on: [] }
    ];

    const order = getExecutionOrder(tasks);
    assert.deepEqual(order, ['taskA', 'taskB', 'taskC']);
  });

  test('3. Circular Dependency: throws clear cycle error', () => {
    const tasks = [
      { id: 'taskA', depends_on: ['taskB'] },
      { id: 'taskB', depends_on: ['taskA'] }
    ];

    assert.throws(
      () => getExecutionOrder(tasks),
      /Circular dependency detected/
    );
  });

  test('4. Missing Dependency: throws error for non-existent task ID', () => {
    const tasks = [
      { id: 'taskA', depends_on: ['non_existent_id'] }
    ];

    assert.throws(
      () => getExecutionOrder(tasks),
      /depends on unknown task non_existent_id/
    );
  });

  test('5. Self Dependency: throws error if task depends on itself', () => {
    const tasks = [
      { id: 'taskA', depends_on: ['taskA'] }
    ];

    assert.throws(
      () => getExecutionOrder(tasks),
      /cannot depend on itself/
    );
  });

  test('6. Empty Tasks Array: returns empty array', () => {
    assert.deepEqual(getExecutionOrder([]), []);
  });

});
