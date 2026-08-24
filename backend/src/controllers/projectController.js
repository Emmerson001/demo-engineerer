const { mockDataStore } = require('../config/supabase');
const { sanitizeInput } = require('../utils/validation');

// GET PROJECTS LIST
exports.getProjects = async (req, res, next) => {
  try {
    let projects = [...mockDataStore.projects];

    if (req.user.role !== 'admin') {
      projects = projects.filter(p => p.client_id === req.user.id);
    }

    return res.json({ success: true, count: projects.length, projects });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE PROJECT DETAILS (With Progress Bar Stages & Milestone Updates)
exports.getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const project = mockDataStore.projects.find(p => p.id === id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (req.user.role !== 'admin' && project.client_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    // Related payments calculation
    const projectPayments = mockDataStore.payments.filter(pay => pay.project_id === id && pay.status === 'Verified');
    const totalPaid = projectPayments.reduce((sum, pay) => sum + Number(pay.amount), 0);
    const balanceRemaining = Math.max(0, project.budget - totalPaid);

    return res.json({
      success: true,
      project,
      financialSummary: {
        totalBudget: project.budget,
        totalPaid,
        balanceRemaining
      }
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: CREATE PROJECT FROM APPROVED REQUEST / MANUAL
exports.createProject = async (req, res, next) => {
  try {
    const { request_id, client_id, title, location, budget, start_date, expected_completion_date, description } = req.body;

    if (!client_id || !title || !budget) {
      return res.status(400).json({ success: false, message: 'Client ID, project title, and budget are required.' });
    }

    const clientObj = mockDataStore.users.find(u => u.id === client_id);

    const newProject = {
      id: 'p' + Date.now().toString(16) + '0000000000',
      request_id: request_id || null,
      client_id,
      client_name: clientObj ? clientObj.full_name : 'Client User',
      title: sanitizeInput(title),
      location: sanitizeInput(location || 'Nigeria'),
      status: 'Approved',
      progress_percentage: 0,
      budget: Number(budget),
      start_date: start_date || new Date().toISOString().split('T')[0],
      expected_completion_date: expected_completion_date || null,
      description: sanitizeInput(description || ''),
      updates: [
        { stage_name: 'Site Clearance & Excavation', status: 'Pending', progress_increment: 15, update_date: new Date().toISOString() },
        { stage_name: 'Foundation Concrete Slab', status: 'Pending', progress_increment: 20, update_date: new Date().toISOString() },
        { stage_name: 'Superstructure Blockwork', status: 'Pending', progress_increment: 20, update_date: new Date().toISOString() },
        { stage_name: 'Roofing Installation', status: 'Pending', progress_increment: 15, update_date: new Date().toISOString() },
        { stage_name: 'MEP Conduit & Plastering', status: 'Pending', progress_increment: 15, update_date: new Date().toISOString() },
        { stage_name: 'Tiling, Painting & Handover', status: 'Pending', progress_increment: 15, update_date: new Date().toISOString() }
      ],
      created_at: new Date().toISOString()
    };

    mockDataStore.projects.unshift(newProject);

    if (request_id) {
      const reqObj = mockDataStore.project_requests.find(r => r.id === request_id);
      if (reqObj) reqObj.status = 'Project Approved';
    }

    // Notify Client
    mockDataStore.notifications.unshift({
      id: 'n' + Date.now().toString(16),
      user_id: client_id,
      title: 'Project Initiated!',
      message: `Your project "${title}" has been approved and initialized in the system.`,
      link: '/client/projects.html',
      read_status: false,
      created_at: new Date().toISOString()
    });

    return res.status(201).json({ success: true, message: 'Project created successfully.', project: newProject });
  } catch (error) {
    next(error);
  }
};

// ADMIN: UPDATE PROJECT PROGRESS & STAGES
exports.updateProgress = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { progress_percentage, status, stage_index, stage_status } = req.body;

    const project = mockDataStore.projects.find(p => p.id === id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (progress_percentage !== undefined) {
      project.progress_percentage = Math.min(100, Math.max(0, Number(progress_percentage)));
    }

    if (status) {
      project.status = status;
    }

    if (stage_index !== undefined && project.updates && project.updates[stage_index]) {
      project.updates[stage_index].status = stage_status || 'Completed';
    }

    // Notify client of progress update
    mockDataStore.notifications.unshift({
      id: 'n' + Date.now().toString(16),
      user_id: project.client_id,
      title: 'Construction Progress Update',
      message: `Project "${project.title}" progress updated to ${project.progress_percentage}%.`,
      link: '/client/projects.html',
      read_status: false,
      created_at: new Date().toISOString()
    });

    return res.json({ success: true, message: 'Project progress updated successfully.', project });
  } catch (error) {
    next(error);
  }
};
