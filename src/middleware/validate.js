import { z } from 'zod';

const createTaskSchema = z.object({
  title: z.string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title is required and cannot be empty'),
  priority: z.enum(['low', 'medium', 'high', 'critical'], {
    errorMap: () => ({ message: "Priority must be one of 'low', 'medium', 'high', or 'critical'" })
  }),
  status: z.enum(['pending', 'in_progress', 'completed'], {
    errorMap: () => ({ message: "Status must be one of 'pending', 'in_progress', or 'completed'" })
  }).default('pending'),
  due_date: z.union([
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be in YYYY-MM-DD format'),
    z.null()
  ]).optional(),
  estimated_hours: z.number({ invalid_type_error: 'Estimated hours must be a number' })
    .positive('Estimated hours must be greater than 0')
});

const updateStatusSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed'], {
    errorMap: () => ({ message: "Status must be one of 'pending', 'in_progress', or 'completed'" })
  })
});

const listQuerySchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed'], {
    errorMap: () => ({ message: "Invalid status filter. Must be 'pending', 'in_progress', or 'completed'" })
  }).optional()
});

function formatZodErrors(error) {
  return error.errors.map(err => ({
    field: err.path.join('.'),
    message: err.message
  }));
}

export function validateCreateTask(req, res, next) {
  const result = createTaskSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      error: 'Validation failed',
      details: formatZodErrors(result.error)
    });
  }
  req.body = result.data;
  next();
}

export function validateUpdateStatus(req, res, next) {
  const result = updateStatusSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      error: 'Validation failed',
      details: formatZodErrors(result.error)
    });
  }
  req.body = result.data;
  next();
}

export function validateListQuery(req, res, next) {
  const result = listQuerySchema.safeParse(req.query);
  if (!result.success) {
    return res.status(400).json({
      error: 'Validation failed',
      details: formatZodErrors(result.error)
    });
  }
  next();
}
