import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Setup Prisma and Supabase Clients
const prisma = new PrismaClient();
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

// Middleware
app.use(cors());
app.use(express.json());

// Token Authentication Middleware
async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error during auth' });
  }
}

// Data Mappers to support both camelCase (Prisma) and snake_case (Supabase compatibility)
function mapProfile(profile) {
  if (!profile) return null;
  return {
    ...profile,
    created_at: profile.createdAt,
  };
}

function mapProject(project) {
  if (!project) return null;
  return {
    ...project,
    user_id: project.userId,
    start_date: project.startDate,
    end_date: project.endDate,
    created_at: project.createdAt,
  };
}

function mapTask(task) {
  if (!task) return null;
  return {
    ...task,
    project_id: task.projectId,
    due_date: task.dueDate,
    created_at: task.createdAt,
  };
}

function mapActivity(activity) {
  if (!activity) return null;
  return {
    ...activity,
    user_id: activity.userId,
    created_at: activity.createdAt,
  };
}

// ==========================================
// ROUTES
// ==========================================

// --- Profile Routes ---
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    // Try to find the profile; if not found, upsert it using auth user metadata
    let profile = await prisma.profile.findUnique({
      where: { id: req.user.id }
    });

    if (!profile) {
      // Profile not yet created by DB trigger — create it now from auth metadata
      const name = req.user.user_metadata?.name || req.user.email?.split('@')[0] || 'User';
      const email = req.user.email || '';
      profile = await prisma.profile.upsert({
        where: { id: req.user.id },
        update: {},
        create: { id: req.user.id, name, email }
      });
    }

    res.json(mapProfile(profile));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/profile', authenticateToken, async (req, res) => {
  const { name, email } = req.body;
  try {
    const profile = await prisma.profile.upsert({
      where: { id: req.user.id },
      update: { name, email },
      create: { id: req.user.id, name, email }
    });
    res.json(mapProfile(profile));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/profile', authenticateToken, async (req, res) => {
  const { name, email } = req.body;
  try {
    const profile = await prisma.profile.upsert({
      where: { id: req.user.id },
      update: { name, email },
      create: { id: req.user.id, name, email }
    });
    res.json(mapProfile(profile));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Project Routes ---
app.get('/api/projects', authenticateToken, async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(projects.map(mapProject));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects', authenticateToken, async (req, res) => {
  const { name, description, status, startDate, endDate, start_date, end_date } = req.body;
  try {
    const sDate = startDate || start_date;
    const eDate = endDate || end_date;
    const project = await prisma.project.create({
      data: {
        userId: req.user.id,
        name,
        description,
        status: status || 'Not Started',
        startDate: sDate ? new Date(sDate) : null,
        endDate: eDate ? new Date(eDate) : null
      }
    });
    res.json(mapProject(project));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/projects/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name, description, status, startDate, endDate, start_date, end_date } = req.body;
  try {
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    const sDate = startDate || start_date;
    const eDate = endDate || end_date;
    const project = await prisma.project.update({
      where: { id },
      data: {
        name,
        description,
        status,
        startDate: sDate ? new Date(sDate) : null,
        endDate: eDate ? new Date(eDate) : null
      }
    });
    res.json(mapProject(project));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/projects/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    await prisma.project.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Task Routes ---
app.get('/api/tasks', authenticateToken, async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: {
        project: {
          userId: req.user.id
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(tasks.map(mapTask));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tasks', authenticateToken, async (req, res) => {
  const { projectId, project_id, name, description, priority, status, dueDate, due_date } = req.body;
  try {
    const targetProjectId = projectId || project_id;
    // Verify user owns the project
    const project = await prisma.project.findUnique({ where: { id: targetProjectId } });
    if (!project || project.userId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    const dDate = dueDate || due_date;
    const task = await prisma.task.create({
      data: {
        projectId: targetProjectId,
        name,
        description,
        priority: priority || 'Medium',
        status: status || 'Pending',
        dueDate: dDate ? new Date(dDate) : null
      }
    });
    res.json(mapTask(task));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/tasks/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name, description, priority, status, dueDate, due_date } = req.body;
  try {
    const existing = await prisma.task.findUnique({
      where: { id },
      include: { project: true }
    });
    if (!existing || existing.project.userId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    const dDate = dueDate || due_date;
    const task = await prisma.task.update({
      where: { id },
      data: {
        name,
        description,
        priority,
        status,
        dueDate: dDate ? new Date(dDate) : null
      }
    });
    res.json(mapTask(task));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/tasks/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const existing = await prisma.task.findUnique({
      where: { id },
      include: { project: true }
    });
    if (!existing || existing.project.userId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    await prisma.task.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Activity Routes ---
app.get('/api/activities', authenticateToken, async (req, res) => {
  try {
    const activities = await prisma.activity.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(activities.map(mapActivity));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/activities', authenticateToken, async (req, res) => {
  const { message, type } = req.body;
  try {
    const activity = await prisma.activity.create({
      data: {
        userId: req.user.id,
        message,
        type
      }
    });
    res.json(mapActivity(activity));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
