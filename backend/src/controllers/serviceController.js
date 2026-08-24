const { mockDataStore } = require('../config/supabase');
const { sanitizeInput } = require('../utils/validation');

// GET ALL SERVICES
exports.getAllServices = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    let services = [...mockDataStore.services];

    if (category && category !== 'All') {
      services = services.filter(s => s.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      services = services.filter(s => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q));
    }

    return res.json({ success: true, count: services.length, services });
  } catch (error) {
    next(error);
  }
};

// GET SERVICE BY ID / SLUG
exports.getServiceById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const service = mockDataStore.services.find(s => s.id === id || s.slug === id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    return res.json({ success: true, service });
  } catch (error) {
    next(error);
  }
};

// ADMIN: CREATE SERVICE
exports.createService = async (req, res, next) => {
  try {
    const { name, category, description, image_url, starting_price, duration_estimate } = req.body;

    if (!name || !description || !starting_price) {
      return res.status(400).json({ success: false, message: 'Name, description, and starting price are required.' });
    }

    const newService = {
      id: 's' + Date.now().toString(16) + '0000000000',
      name: sanitizeInput(name),
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
      category: sanitizeInput(category || 'General Construction'),
      description: sanitizeInput(description),
      image_url: image_url || 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80',
      starting_price: Number(starting_price) || 0,
      price_type: 'Starting From',
      duration_estimate: duration_estimate || '2-4 Weeks',
      status: 'active',
      created_at: new Date().toISOString()
    };

    mockDataStore.services.push(newService);

    return res.status(201).json({ success: true, message: 'Service created successfully.', service: newService });
  } catch (error) {
    next(error);
  }
};

// ADMIN: UPDATE SERVICE
exports.updateService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const service = mockDataStore.services.find(s => s.id === id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    const { name, category, description, image_url, starting_price, duration_estimate, status } = req.body;

    if (name) service.name = sanitizeInput(name);
    if (category) service.category = sanitizeInput(category);
    if (description) service.description = sanitizeInput(description);
    if (image_url) service.image_url = image_url;
    if (starting_price !== undefined) service.starting_price = Number(starting_price);
    if (duration_estimate) service.duration_estimate = duration_estimate;
    if (status) service.status = status;

    return res.json({ success: true, message: 'Service updated successfully.', service });
  } catch (error) {
    next(error);
  }
};

// ADMIN: DELETE SERVICE
exports.deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const index = mockDataStore.services.findIndex(s => s.id === id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    mockDataStore.services.splice(index, 1);
    return res.json({ success: true, message: 'Service deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
