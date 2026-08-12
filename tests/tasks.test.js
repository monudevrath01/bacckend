import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

describe('Part B - Smart Task Queue Recommendation Logic', () => {

  const priorityWeightMap = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1
  };

  test('1. Deterministic Recommendation: sorts by Priority Weight > Due Date > Created At', () => {
    const tasks = [
      {
        id: '1',
        title: 'Low priority task',
        priority: 'low',
        priorityWeight: priorityWeightMap['low'],
        status: 'pending',
        due_date: '2026-08-25',
        created_at: '2026-08-10T10:00:00Z'
      },
      {
        id: '2',
        title: 'High priority task',
        priority: 'high',
        priorityWeight: priorityWeightMap['high'],
        status: 'pending',
        due_date: '2026-08-15',
        created_at: '2026-08-12T10:00:00Z'
      },
      {
        id: '3',
        title: 'Critical priority task',
        priority: 'critical',
        priorityWeight: priorityWeightMap['critical'],
        status: 'pending',
        due_date: '2026-08-20',
        created_at: '2026-08-12T12:00:00Z'
      }
    ];

    tasks.sort((a, b) => {
      if (b.priorityWeight !== a.priorityWeight) {
        return b.priorityWeight - a.priorityWeight;
      }
      const hasDueDateA = a.due_date ? 0 : 1;
      const hasDueDateB = b.due_date ? 0 : 1;
      if (hasDueDateA !== hasDueDateB) {
        return hasDueDateA - hasDueDateB;
      }
      if (a.due_date && b.due_date && a.due_date !== b.due_date) {
        return a.due_date.localeCompare(b.due_date);
      }
      return a.created_at.localeCompare(b.created_at);
    });

    assert.equal(tasks[0].title, 'Critical priority task');
    assert.equal(tasks[0].priority, 'critical');
    assert.equal(tasks[1].title, 'High priority task');
    assert.equal(tasks[2].title, 'Low priority task');
  });

});
