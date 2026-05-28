import User from './User.js';
import Team from './Team.js';
import Member from './Member.js';
import Task from './Task.js';

// User-Team Associations
// Team Creator
Team.belongsTo(User, { as: 'creator', foreignKey: 'creatorId' });
User.hasMany(Team, { as: 'createdTeams', foreignKey: 'creatorId' });

// Members (Junction table)
User.belongsToMany(Team, { through: Member, foreignKey: 'userId', as: 'teams' });
Team.belongsToMany(User, { through: Member, foreignKey: 'teamId', as: 'members' });

// Add direct associations for querying Member attributes directly
User.hasMany(Member, { foreignKey: 'userId', as: 'memberships' });
Member.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Team.hasMany(Member, { foreignKey: 'teamId', as: 'memberships' });
Member.belongsTo(Team, { foreignKey: 'teamId', as: 'team' });

// Task Associations
Task.belongsTo(Team, { foreignKey: 'teamId', as: 'team' });
Team.hasMany(Task, { foreignKey: 'teamId', as: 'tasks', onDelete: 'CASCADE' });

Task.belongsTo(User, { as: 'creator', foreignKey: 'creatorId' });
User.hasMany(Task, { as: 'createdTasks', foreignKey: 'creatorId' });

Task.belongsTo(User, { as: 'assignee', foreignKey: 'assigneeId' });
User.hasMany(Task, { as: 'assignedTasks', foreignKey: 'assigneeId' });

export { User, Team, Member, Task };
