const { mockDataStore } = require('../config/supabase');

// GET ADMIN DASHBOARD STATS
exports.getDashboardStats = async (req, res, next) => {
  try {
    const clientsCount = mockDataStore.users.filter(u => u.role === 'client').length;
    const totalProjects = mockDataStore.projects.length;
    const activeProjects = mockDataStore.projects.filter(p => p.status === 'In Progress' || p.status === 'Approved').length;
    const completedProjects = mockDataStore.projects.filter(p => p.status === 'Completed').length;
    const pendingRequests = mockDataStore.project_requests.filter(r => r.status === 'Pending' || r.status === 'Under Review').length;
    const totalQuotations = mockDataStore.quotations.length;

    // Verified Revenue in ₦
    const verifiedPayments = mockDataStore.payments.filter(p => p.status === 'Verified');
    const totalRevenue = verifiedPayments.reduce((sum, p) => sum + Number(p.amount), 0);

    // Outstanding Payments
    const totalContractValue = mockDataStore.projects.reduce((sum, p) => sum + Number(p.budget), 0);
    const outstandingPayments = Math.max(0, totalContractValue - totalRevenue);

    // Projects by category breakdown
    const categoryCounts = {};
    mockDataStore.structures.forEach(s => {
      categoryCounts[s.structure_type] = (categoryCounts[s.structure_type] || 0) + 1;
    });

    // Recent activity list
    const recentRequests = mockDataStore.project_requests.slice(0, 5);
    const recentPayments = mockDataStore.payments.slice(0, 5);

    return res.json({
      success: true,
      stats: {
        totalClients: clientsCount,
        totalProjects,
        activeProjects,
        completedProjects,
        pendingRequests,
        totalQuotations,
        totalRevenue,
        outstandingPayments
      },
      charts: {
        projectsByCategory: categoryCounts,
        monthlyRevenue: [
          { month: 'Jan', revenue: 15000000 },
          { month: 'Feb', revenue: 28000000 },
          { month: 'Mar', revenue: 35000000 },
          { month: 'Apr', revenue: 42000000 },
          { month: 'May', revenue: 60000000 },
          { month: 'Jun', revenue: totalRevenue }
        ]
      },
      recentRequests,
      recentPayments
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL CLIENTS LIST
exports.getAllClients = async (req, res, next) => {
  try {
    const clients = mockDataStore.users
      .filter(u => u.role === 'client')
      .map(u => {
        const clientProjects = mockDataStore.projects.filter(p => p.client_id === u.id).length;
        const clientRequests = mockDataStore.project_requests.filter(r => r.client_id === u.id).length;
        const { password_hash, ...cleanUser } = u;
        return {
          ...cleanUser,
          projectCount: clientProjects,
          requestCount: clientRequests
        };
      });

    return res.json({ success: true, count: clients.length, clients });
  } catch (error) {
    next(error);
  }
};

// TOGGLE CLIENT ACCOUNT STATUS (ENABLE / DISABLE)
exports.toggleClientStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const client = mockDataStore.users.find(u => u.id === id && u.role === 'client');

    if (!client) {
      return res.status(404).json({ success: false, message: 'Client account not found.' });
    }

    client.is_active = !client.is_active;

    return res.json({
      success: true,
      message: `Client account has been ${client.is_active ? 'activated' : 'deactivated'}.`,
      is_active: client.is_active
    });
  } catch (error) {
    next(error);
  }
};

// PUBLIC CONTACT FORM SUBMISSION
exports.submitContactForm = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
    }

    const contactMsg = {
      id: 'c' + Date.now().toString(16),
      name: name.trim(),
      email: email.trim(),
      phone: phone || '',
      subject: subject || 'General Inquiry',
      message: message.trim(),
      status: 'New',
      created_at: new Date().toISOString()
    };

    mockDataStore.contact_messages.unshift(contactMsg);

    return res.status(201).json({ success: true, message: 'Thank you! Your message has been sent to our engineering support team.' });
  } catch (error) {
    next(error);
  }
};
