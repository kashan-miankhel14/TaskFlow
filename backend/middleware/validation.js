import { body, validationResult } from 'express-validator';

// Common error formatter
export const validate = (validations) => {
  return async (req, res, next) => {
    // Run all validations
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    return res.status(400).json({ errors: errors.array() });
  };
};

export const registerValidation = [
  body('email').isEmail().withMessage('Please provide a valid email address.').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
  body('name').trim().notEmpty().withMessage('Name is required.')
];

export const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email address.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.')
];

export const teamValidation = [
  body('name').trim().notEmpty().withMessage('Team name is required.'),
  body('description').optional().trim()
];

export const taskValidation = [
  body('title').trim().notEmpty().withMessage('Task title is required.'),
  body('description').optional().trim(),
  body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Priority must be Low, Medium, or High.'),
  body('status').optional().isIn(['Todo', 'In Progress', 'Completed']).withMessage('Status must be Todo, In Progress, or Completed.'),
  body('dueDate').optional({ checkFalsy: true }).isISO8601().withMessage('Due date must be a valid date.'),
  body('teamId').isInt().withMessage('Valid team ID is required.'),
  body('assigneeId').optional({ nullable: true }).custom(value => {
    if (value === null || value === '' || Number.isInteger(Number(value))) {
      return true;
    }
    throw new Error('Assignee ID must be an integer or null.');
  })
];

export const taskUpdateValidation = [
  body('title').optional().trim().notEmpty().withMessage('Task title cannot be empty.'),
  body('description').optional().trim(),
  body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Priority must be Low, Medium, or High.'),
  body('status').optional().isIn(['Todo', 'In Progress', 'Completed']).withMessage('Status must be Todo, In Progress, or Completed.'),
  body('dueDate').optional({ checkFalsy: true }).isISO8601().withMessage('Due date must be a valid date.'),
  body('assigneeId').optional({ nullable: true }).custom(value => {
    if (value === null || value === '' || Number.isInteger(Number(value))) {
      return true;
    }
    throw new Error('Assignee ID must be an integer or null.');
  })
];
