import express from 'express';
import { Team, User, Member } from '../models/index.js';
import { isAuthenticated } from '../middleware/auth.js';
import { validate, teamValidation } from '../middleware/validation.js';

const router = express.Router();

// All routes here require authentication
router.use(isAuthenticated);

// Create Team
router.post('/', validate(teamValidation), async (req, res, next) => {
  try {
    const { name, description } = req.body;
    
    // Create the team
    const newTeam = await Team.create({
      name,
      description,
      creatorId: req.user.id
    });

    // Add creator as a team member
    await Member.create({
      userId: req.user.id,
      teamId: newTeam.id,
      role: 'creator',
      inviteStatus: 'accepted'
    });

    // Retrieve the team with creator profile
    const teamWithDetails = await Team.findByPk(newTeam.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] }
      ]
    });

    return res.status(201).json({ message: 'Team created successfully.', team: teamWithDetails });
  } catch (err) {
    next(err);
  }
});

// Get User's Teams (Teams they created or joined)
router.get('/', async (req, res, next) => {
  try {
    const teams = await Team.findAll({
      include: [
        {
          model: User,
          as: 'members',
          where: { id: req.user.id },
          attributes: [], // Just filter by membership
          through: { attributes: [] }
        },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] }
      ]
    });

    return res.status(200).json({ teams });
  } catch (err) {
    next(err);
  }
});

// Delete Team (Only creator can delete)
router.delete('/:id', async (req, res, next) => {
  try {
    const teamId = req.params.id;
    const team = await Team.findByPk(teamId);

    if (!team) {
      return res.status(404).json({ message: 'Team not found.' });
    }

    // Role-based check: Only creator can delete
    if (team.creatorId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied. Only the team creator can delete this team.' });
    }

    await team.destroy();
    return res.status(200).json({ message: 'Team deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

// Add Member to Team (Invite)
router.post('/:id/members', async (req, res, next) => {
  try {
    const teamId = req.params.id;
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email address is required.' });
    }

    const team = await Team.findByPk(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Team not found.' });
    }

    // Check if current user is a member of this team
    const userMembership = await Member.findOne({ where: { teamId, userId: req.user.id } });
    if (!userMembership) {
      return res.status(403).json({ message: 'Access denied. You are not a member of this team.' });
    }

    // Find the user by email
    const userToAdd = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    
    // Stub invite logic: If user is not in system, return success mock
    if (!userToAdd) {
      return res.status(200).json({
        message: `An invitation email has been sent to ${email} (stubbed logic).`,
        isStubbed: true
      });
    }

    // Check if user is already in the team
    const existingMembership = await Member.findOne({ where: { teamId, userId: userToAdd.id } });
    if (existingMembership) {
      return res.status(400).json({ message: 'User is already a member of this team.' });
    }

    // Add user as a member
    await Member.create({
      userId: userToAdd.id,
      teamId: team.id,
      role: 'member',
      inviteStatus: 'accepted'
    });

    const memberDetails = {
      id: userToAdd.id,
      name: userToAdd.name,
      email: userToAdd.email,
      role: 'member'
    };

    return res.status(200).json({
      message: 'Member added to team successfully.',
      member: memberDetails
    });
  } catch (err) {
    next(err);
  }
});

// Get Team Members
router.get('/:id/members', async (req, res, next) => {
  try {
    const teamId = req.params.id;

    // Check if current user is in team
    const userMembership = await Member.findOne({ where: { teamId, userId: req.user.id } });
    if (!userMembership) {
      return res.status(403).json({ message: 'Access denied. You are not a member of this team.' });
    }

    const memberships = await Member.findAll({
      where: { teamId },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
      ]
    });

    const members = memberships.map(m => ({
      id: m.user.id,
      name: m.user.name,
      email: m.user.email,
      role: m.role,
      inviteStatus: m.inviteStatus
    }));

    return res.status(200).json({ members });
  } catch (err) {
    next(err);
  }
});

export default router;
