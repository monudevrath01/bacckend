import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { clearTasks } from '../src/services/taskService.js';

describe('Part B - Smart Task Queue API Integration Tests', () => {

  beforeEach(async () => {
    await clearTasks();
  });

  describe('1. Task Creation (POST /tasks)', () => {
    test('creates a task successfully with valid data', async () => {
      const payload = {
        title: 'Build API Integration Tests',
        priority: 'high',
        status: 'pending',
        due_date: '2026-08-25',
        estimated_hours: 4
      };

      const res = await request(app)
        .post('/tasks')
        .send(payload)
        .expect(201);

      assert.ok(res.body.id, 'Task response should include generated ID');
      assert.equal(res.body.title, payload.title);
      assert.equal(res.body.priority, payload.priority);
      assert.equal(res.body.status, payload.status);
      assert.equal(res.body.due_date, payload.due_date);
      assert.equal(res.body.estimated_hours, payload.estimated_hours);
      assert.ok(res.body.created_at, 'Task response should include created_at timestamp');
    });

    test('defaults status to pending if status is omitted', async () => {
      const payload = {
        title: 'Task without status field',
        priority: 'medium',
        estimated_hours: 2
      };

      const res = await request(app)
        .post('/tasks')
        .send(payload)
        .expect(201);

      assert.equal(res.body.status, 'pending');
    });
  });

  describe('2. Request Validation', () => {
    test('returns 400 Bad Request when title is missing', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({
          priority: 'high',
          estimated_hours: 3
        })
        .expect(400);

      assert.equal(res.body.error, 'Validation failed');
      assert.ok(Array.isArray(res.body.details));
      assert.ok(res.body.details.some((d) => d.field === 'title'));
    });

    test('returns 400 Bad Request when priority is invalid', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({
          title: 'Invalid Priority Task',
          priority: 'urgent',
          estimated_hours: 3
        })
        .expect(400);

      assert.equal(res.body.error, 'Validation failed');
      assert.ok(res.body.details.some((d) => d.field === 'priority'));
    });

    test('returns 400 Bad Request when estimated_hours is negative or non-numeric', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({
          title: 'Negative Hours Task',
          priority: 'low',
          estimated_hours: -5
        })
        .expect(400);

      assert.equal(res.body.error, 'Validation failed');
      assert.ok(res.body.details.some((d) => d.field === 'estimated_hours'));
    });

    test('returns 400 Bad Request when due_date format is invalid', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({
          title: 'Bad Date Task',
          priority: 'low',
          due_date: '25-08-2026',
          estimated_hours: 1
        })
        .expect(400);

      assert.equal(res.body.error, 'Validation failed');
      assert.ok(res.body.details.some((d) => d.field === 'due_date'));
    });

    test('returns 400 Bad Request when status update has invalid enum', async () => {
      const createRes = await request(app)
        .post('/tasks')
        .send({
          title: 'Status Update Validation Test',
          priority: 'low',
          estimated_hours: 1
        })
        .expect(201);

      const res = await request(app)
        .patch(`/tasks/${createRes.body.id}/status`)
        .send({ status: 'invalid_status_value' })
        .expect(400);

      assert.equal(res.body.error, 'Validation failed');
    });

    test('returns 400 Bad Request when query status filter is invalid', async () => {
      const res = await request(app)
        .get('/tasks?status=unknown_status')
        .expect(400);

      assert.equal(res.body.error, 'Validation failed');
    });
  });

  describe('3. Task Listing and Filtering (GET /tasks)', () => {
    test('lists all tasks and filters by status correctly', async () => {
      await request(app).post('/tasks').send({
        title: 'Pending Task 1',
        priority: 'medium',
        status: 'pending',
        estimated_hours: 2
      });

      await request(app).post('/tasks').send({
        title: 'In Progress Task 1',
        priority: 'high',
        status: 'in_progress',
        estimated_hours: 3
      });

      await request(app).post('/tasks').send({
        title: 'Completed Task 1',
        priority: 'low',
        status: 'completed',
        estimated_hours: 1
      });

      const allRes = await request(app).get('/tasks').expect(200);
      assert.equal(allRes.body.length, 3);

      const pendingRes = await request(app).get('/tasks?status=pending').expect(200);
      assert.equal(pendingRes.body.length, 1);
      assert.equal(pendingRes.body[0].title, 'Pending Task 1');

      const completedRes = await request(app).get('/tasks?status=completed').expect(200);
      assert.equal(completedRes.body.length, 1);
      assert.equal(completedRes.body[0].title, 'Completed Task 1');
    });
  });

  describe('4. Task Status Updates (PATCH /tasks/:id/status)', () => {
    test('updates task status successfully', async () => {
      const createRes = await request(app)
        .post('/tasks')
        .send({
          title: 'Task to be updated',
          priority: 'medium',
          status: 'pending',
          estimated_hours: 2
        })
        .expect(201);

      const taskId = createRes.body.id;

      const updateRes = await request(app)
        .patch(`/tasks/${taskId}/status`)
        .send({ status: 'completed' })
        .expect(200);

      assert.equal(updateRes.body.id, taskId);
      assert.equal(updateRes.body.status, 'completed');
    });

    test('returns 404 when updating status of non-existent task', async () => {
      const fakeId = '000000000000000000000000';
      await request(app)
        .patch(`/tasks/${fakeId}/status`)
        .send({ status: 'completed' })
        .expect(404);
    });
  });

  describe('5. Task Deletion (DELETE /tasks/:id)', () => {
    test('deletes task successfully and removes it from task list', async () => {
      const createRes = await request(app)
        .post('/tasks')
        .send({
          title: 'Task to be deleted',
          priority: 'low',
          estimated_hours: 1
        })
        .expect(201);

      const taskId = createRes.body.id;

      await request(app)
        .delete(`/tasks/${taskId}`)
        .expect(200);

      const listRes = await request(app).get('/tasks').expect(200);
      assert.equal(listRes.body.length, 0);
    });

    test('returns 404 when deleting non-existent task', async () => {
      const fakeId = '000000000000000000000000';
      await request(app)
        .delete(`/tasks/${fakeId}`)
        .expect(404);
    });
  });

  describe('6. Next Task Endpoint (GET /tasks/next)', () => {
    test('returns 404 when no pending tasks exist', async () => {
      const res = await request(app)
        .get('/tasks/next')
        .expect(404);

      assert.equal(res.body.message, 'No pending tasks available');
    });

    test('recommends the highest priority task deterministically (Critical > High > Medium > Low)', async () => {
      await request(app).post('/tasks').send({
        title: 'Low priority task',
        priority: 'low',
        due_date: '2026-08-25',
        estimated_hours: 1
      });

      await request(app).post('/tasks').send({
        title: 'High priority task',
        priority: 'high',
        due_date: '2026-08-30',
        estimated_hours: 2
      });

      await request(app).post('/tasks').send({
        title: 'Critical priority task',
        priority: 'critical',
        due_date: '2026-08-28',
        estimated_hours: 3
      });

      const res = await request(app)
        .get('/tasks/next')
        .expect(200);

      assert.equal(res.body.title, 'Critical priority task');
      assert.equal(res.body.priority, 'critical');
    });

    test('orders by priority, due date presence, earliest due date, and creation time', async () => {
      // High priority task with earlier due date
      await request(app).post('/tasks').send({
        title: 'High Priority - Earlier Due Date',
        priority: 'high',
        due_date: '2026-08-20',
        estimated_hours: 2
      });

      // High priority task with later due date
      await request(app).post('/tasks').send({
        title: 'High Priority - Later Due Date',
        priority: 'high',
        due_date: '2026-08-25',
        estimated_hours: 2
      });

      // High priority task with no due date
      await request(app).post('/tasks').send({
        title: 'High Priority - No Due Date',
        priority: 'high',
        due_date: null,
        estimated_hours: 2
      });

      const nextRes1 = await request(app).get('/tasks/next').expect(200);
      assert.equal(nextRes1.body.title, 'High Priority - Earlier Due Date');

      // Update the top task to completed
      await request(app)
        .patch(`/tasks/${nextRes1.body.id}/status`)
        .send({ status: 'completed' })
        .expect(200);

      // Now the next recommended task should be 'High Priority - Later Due Date'
      const nextRes2 = await request(app).get('/tasks/next').expect(200);
      assert.equal(nextRes2.body.title, 'High Priority - Later Due Date');
    });
  });

});
