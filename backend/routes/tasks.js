import express from 'express';
import { Op } from 'sequelize';
import { Task, Member, User, Team } from '../models/index.js';
import { isAuthenticated } from '../middleware/auth.js';
import { validate, taskValidation, taskUpdateValidation } from '../middleware/validation.js';

const router = express.Router();

// All routes require authentication
router.use(isAuthenticated);

// Get Reminders (due in next 3 days, not completed, assigned/created by user)
// Place this BEFORE /:id so it doesn't get treated as an ID parameter!
router.get('/reminders', async (req, res, next) => {
  try {
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

    const reminders = await Task.findAll({
      where: {
        [Op.and]: [
          {
            [Op.or]: [
              { assigneeId: req.user.id },
              { creatorId: req.user.id }
            ]
          },
          {
            status: { [Op.ne]: 'Completed' }
          },
          {
            dueDate: {
              [Op.and]: [
                { [Op.ne]: null },
                { [Op.lte]: threeDaysFromNow }
              ]
            }
          }
        ]
      },
      include: [
        { model: Team, as: 'team', attributes: ['id', 'name'] }
      ],
      order: [['dueDate', 'ASC']]
    });

    return res.status(200).json({ reminders });
  } catch (err) {
    next(err);
  }
});

// Create Task
router.post('/', validate(taskValidation), async (req, res, next) => {
  try {
    const { title, description, priority, status, dueDate, teamId, assigneeId } = req.body;

    // Verify current user is a member of the team
    const membership = await Member.findOne({ where: { teamId, userId: req.user.id } });
    if (!membership) {
      return res.status(403).json({ message: 'Access denied. You are not a member of this team.' });
    }

    // Verify assignee is a member of the team (if assigneeId is provided)
    if (assigneeId) {
      const assigneeMembership = await Member.findOne({ where: { teamId, userId: assigneeId } });
      if (!assigneeMembership) {
        return res.status(400).json({ message: 'Assignee must be a member of the selected team.' });
      }
    }

    const newTask = await Task.create({
      title,
      description,
      priority,
      status,
      dueDate: dueDate || null,
      teamId,
      assigneeId: assigneeId || null,
      creatorId: req.user.id
    });

    const taskWithDetails = await Task.findByPk(newTask.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: Team, as: 'team', attributes: ['id', 'name'] }
      ]
    });

    return res.status(201).json({ message: 'Task created successfully.', task: taskWithDetails });
  } catch (err) {
    next(err);
  }
});

// Get Tasks (with Search and Filters)
router.get('/', async (req, res, next) => {
  try {
    const { teamId, assigneeId, status, search } = req.query;
    
    // Base conditions
    const whereConditions = {};

    // 1. Filter by team (and verify membership)
    if (teamId) {
      const membership = await Member.findOne({ where: { teamId, userId: req.user.id } });
      if (!membership) {
        return res.status(403).json({ message: 'Access denied. You are not a member of this team.' });
      }
      whereConditions.teamId = teamId;
    } else {
      // Get all team IDs the user is a member of
      const userMemberships = await Member.findAll({ where: { userId: req.user.id } });
      const userTeamIds = userMemberships.map(m => m.teamId);
      
      whereConditions.teamId = { [Op.in]: userTeamIds };
    }

    // 2. Filter by assignee
    if (assigneeId) {
      whereConditions.assigneeId = assigneeId;
    }

    // 3. Filter by status
    if (status) {
      whereConditions.status = status;
    }

    // 4. Search text
    if (search) {
      whereConditions[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const tasks = await Task.findAll({
      where: whereConditions,
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: Team, as: 'team', attributes: ['id', 'name'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({ tasks });
  } catch (err) {
    next(err);
  }
});

// Update Task
router.put('/:id', validate(taskUpdateValidation), async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const { title, description, priority, status, dueDate, assigneeId } = req.body;

    const task = await Task.findByPk(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    // Verify user is in task's team
    const membership = await Member.findOne({ where: { teamId: task.teamId, userId: req.user.id } });
    if (!membership) {
      return res.status(403).json({ message: 'Access denied. You are not a member of this team.' });
    }

    // Verify assignee is in team
    if (assigneeId) {
      const assigneeMembership = await Member.findOne({ where: { teamId: task.teamId, userId: assigneeId } });
      if (!assigneeMembership) {
        return res.status(400).json({ message: 'Assignee must be a member of the team.' });
      }
    }

    // Update
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate || null;
    if (assigneeId !== undefined) task.assigneeId = assigneeId || null;

    await task.save();

    const updatedTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: Team, as: 'team', attributes: ['id', 'name'] }
      ]
    });

    return res.status(200).json({ message: 'Task updated successfully.', task: updatedTask });
  } catch (err) {
    next(err);
  }
});

// Delete Task
router.delete('/:id', async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const task = await Task.findByPk(taskId);

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    // Verify current user is a member of the task's team
    const membership = await Member.findOne({ where: { teamId: task.teamId, userId: req.user.id } });
    if (!membership) {
      return res.status(403).json({ message: 'Access denied. You are not a member of this team.' });
    }

    await task.destroy();
    return res.status(200).json({ message: 'Task deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

export default router;
