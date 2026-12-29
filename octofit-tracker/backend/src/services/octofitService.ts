import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(_input: unknown) {
  if (!isRecord(_input)) throw httpError(400, 'Activity input is required');

  const { userId, teamId, type, minutes } = _input;
  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || typeof type !== 'string'
    || type.trim().length === 0
    || typeof minutes !== 'number'
    || !Number.isFinite(minutes)
    || minutes <= 0
  ) {
    throw httpError(400, 'A valid userId, teamId, type, and minutes are required');
  }
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw httpError(400, 'Invalid userId or teamId');
  }

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user || !team) throw httpError(404, 'User or team not found');

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  if (!isRecord(_input) || typeof _input.name !== 'string' || _input.name.trim().length === 0) {
    throw httpError(400, 'Team name is required');
  }
  if (typeof _input.mascot !== 'string' || _input.mascot.trim().length === 0) {
    throw httpError(400, 'Team mascot is required');
  }

  const submittedMembers = _input.members ?? [];
  if (!Array.isArray(submittedMembers)) throw httpError(400, 'Team members must be an array');

  const memberIds: string[] = [];
  for (const member of submittedMembers) {
    if (typeof member !== 'string' || !mongoose.isValidObjectId(member)) {
      throw httpError(400, 'Invalid team member ID');
    }
    if (!(await User.exists({ _id: member }))) throw httpError(404, 'Team member not found');
    memberIds.push(member);
  }

  const team = await Team.create({
    name: _input.name.trim(),
    mascot: _input.mascot.trim(),
    members: memberIds,
  });
  await User.updateMany({ _id: { $in: memberIds } }, { $set: { team: team._id } });
  return team;
}

export async function getLeaderboard() {
  const [teams, activities] = await Promise.all([
    Team.find().lean(),
    Activity.find().lean(),
  ]);

  const totals = new Map<string, number>();
  for (const activity of activities) {
    const teamId = activity.team?.toString();
    if (!teamId) continue;
    totals.set(teamId, (totals.get(teamId) ?? 0) + activity.points);
  }

  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totals.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(_userEmail: string) {
  if (typeof _userEmail !== 'string' || _userEmail.trim().length === 0) {
    throw httpError(400, 'User email is required');
  }

  const user = await User.findOne({ email: _userEmail.trim().toLowerCase() }).lean();
  if (!user) throw httpError(404, 'User not found');

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const preferredFocus = recentActivity?.type === 'run'
    ? 'endurance'
    : user.fitnessGoal;

  const workouts = await Workout.find().lean();
  const matching = workouts
    .filter((workout) => workout.focus === preferredFocus)
    .sort((left, right) => left.title.localeCompare(right.title));
  const suggestions = matching.length > 0 ? matching : workouts;

  return suggestions.map((workout) => ({
    ...workout,
    reason: recentActivity
      ? `Based on your recent ${recentActivity.type} activity and ${preferredFocus} goal`
      : `Matches your ${preferredFocus} fitness goal`,
  }));
}

export { User };
