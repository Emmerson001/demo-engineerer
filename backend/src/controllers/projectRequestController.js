const { mockDataStore } = require('../config/supabase');
const { sanitizeInput } = require('../utils/validation');

// CLIENT: SUBMIT PROJECT REQUEST
exports.createRequest = async (req, res, next) => {
  try {
    const clientId = req.user.id;
    const { 
      service_id, structure_id, project_type, location, property_address, 
      land_size, desired_bedrooms, desired_floors, budget, 
      preferred_start_date, description, additional_requirements 
    } = req.body;

    if (!project_type || !location || !property_address || !description) {
      return res.status(400).json({ success: false, message: 'Please provide project type, location, address, and description.' });
    }

    const attachments = req.files ? req.files.map(f => f.path || f.filename) : [];

    const newRequest = {
      id: 'q' + Date.now().toString(16) + '0000000000',
      client_id: clientId,
      client_name: req.user.full_name,
      service_id: service_id || null,
      structure_id: structure_id || null,
      project_type: sanitizeInput(project_type),
      location: sanitizeInput(location),
      property_address: sanitizeInput(property_address),
      land_size: sanitizeInput(land_size || ''),
      desired_bedrooms: Number(desired_bedrooms) || 0,
      desired_floors: Number(desired_floors) || 1,
      budget: Number(budget) || 0,
      preferred_start_date: preferred_start_date || null,
      description: sanitizeInput(description),
      additional_requirements: sanitizeInput(additional_requirements || ''),
      attachments,
      status: 'Pending',
      created_at: new Date().toISOString()
    };

    mockDataStore.project_requests.unshift(newRequest);

    // Create Notification for Admin
    mockDataStore.notifications.unshift({
      id: 'n' + Date.now().toString(16),
      user_id: 'a1000000-0000-0000-0000-000000000001',
      title: 'New Project Request Submitted',
      message: `${req.user.full_name} submitted a request for ${project_type} in ${location}.`,
      link: '/admin/requests.html',
      read_status: false,
      created_at: new Date().toISOString()
    });

    return res.status(201).json({
      success: true,
      message: 'Your project request has been submitted successfully! Our team will review and send a quotation shortly.',
      request: newRequest
    });
  } catch (error) {
    next(error);
  }
};

// CLIENT / ADMIN: GET ALL REQUESTS
exports.getRequests = async (req, res, next) => {
  try {
    let requests = [...mockDataStore.project_requests];

    if (req.user.role !== 'admin') {
      requests = requests.filter(r => r.client_id === req.user.id);
    }

    return res.json({ success: true, count: requests.length, requests });
  } catch (error) {
    next(error);
  }
};

// GET REQUEST BY ID
exports.getRequestById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const request = mockDataStore.project_requests.find(r => r.id === id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Project request not found.' });
    }

    if (req.user.role !== 'admin' && request.client_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    return res.json({ success: true, request });
  } catch (error) {
    next(error);
  }
};

// ADMIN: UPDATE REQUEST STATUS
exports.updateRequestStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const request = mockDataStore.project_requests.find(r => r.id === id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    request.status = status;

    // Notify Client
    mockDataStore.notifications.unshift({
      id: 'n' + Date.now().toString(16),
      user_id: request.client_id,
      title: 'Project Request Status Updated',
      message: `Your project request status has been updated to: ${status}`,
      link: '/client/requests.html',
      read_status: false,
      created_at: new Date().toISOString()
    });

    return res.json({ success: true, message: `Request status updated to ${status}`, request });
  } catch (error) {
    next(error);
  }
};
