const { mockDataStore } = require('../config/supabase');
const { sanitizeInput } = require('../utils/validation');

// ADMIN: CREATE QUOTATION
exports.createQuotation = async (req, res, next) => {
  try {
    const { 
      request_id, client_id, description, materials_cost, labour_cost, 
      architectural_cost, engineering_cost, transport_cost, other_cost, 
      discount, vat_rate, valid_until, terms_conditions 
    } = req.body;

    if (!request_id || !client_id) {
      return res.status(400).json({ success: false, message: 'Request ID and Client ID are required.' });
    }

    const mat = Number(materials_cost) || 0;
    const lab = Number(labour_cost) || 0;
    const arch = Number(architectural_cost) || 0;
    const eng = Number(engineering_cost) || 0;
    const trn = Number(transport_cost) || 0;
    const oth = Number(other_cost) || 0;
    const disc = Number(discount) || 0;
    const vatP = vat_rate !== undefined ? Number(vat_rate) : 7.5; // 7.5% Nigerian VAT

    const subtotal = mat + lab + arch + eng + trn + oth - disc;
    const vatAmount = subtotal * (vatP / 100);
    const total_amount = Math.max(0, subtotal + vatAmount);

    const clientObj = mockDataStore.users.find(u => u.id === client_id);

    const quoteNumber = `BP-QUO-2026-${Math.floor(100 + Math.random() * 900)}`;

    const newQuotation = {
      id: 'qt' + Date.now().toString(16) + '0000000000',
      quote_number: quoteNumber,
      request_id,
      client_id,
      client_name: clientObj ? clientObj.full_name : 'Client',
      description: sanitizeInput(description || 'Comprehensive Project Engineering & Construction Quotation'),
      materials_cost: mat,
      labour_cost: lab,
      architectural_cost: arch,
      engineering_cost: eng,
      transport_cost: trn,
      other_cost: oth,
      discount: disc,
      vat_rate: vatP,
      total_amount,
      valid_until: valid_until || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      terms_conditions: terms_conditions || '30% Initial Mobilization Deposit. Milestone payment schedule applies.',
      status: 'Sent',
      created_at: new Date().toISOString()
    };

    mockDataStore.quotations.unshift(newQuotation);

    // Update Project Request Status
    const reqObj = mockDataStore.project_requests.find(r => r.id === request_id);
    if (reqObj) reqObj.status = 'Quotation Sent';

    // Notify Client
    mockDataStore.notifications.unshift({
      id: 'n' + Date.now().toString(16),
      user_id: client_id,
      title: 'Quotation Ready!',
      message: `A official quotation (${quoteNumber}) has been issued for your project request.`,
      link: '/client/quotations.html',
      read_status: false,
      created_at: new Date().toISOString()
    });

    return res.status(201).json({ success: true, message: 'Quotation generated and sent to client successfully.', quotation: newQuotation });
  } catch (error) {
    next(error);
  }
};

// GET ALL QUOTATIONS
exports.getQuotations = async (req, res, next) => {
  try {
    let quotations = [...mockDataStore.quotations];

    if (req.user.role !== 'admin') {
      quotations = quotations.filter(q => q.client_id === req.user.id);
    }

    return res.json({ success: true, count: quotations.length, quotations });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE QUOTATION
exports.getQuotationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const quotation = mockDataStore.quotations.find(q => q.id === id);

    if (!quotation) {
      return res.status(404).json({ success: false, message: 'Quotation not found.' });
    }

    if (req.user.role !== 'admin' && quotation.client_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    return res.json({ success: true, quotation });
  } catch (error) {
    next(error);
  }
};

// CLIENT: RESPOND TO QUOTATION (ACCEPT / REJECT / REQUEST CHANGES)
exports.respondQuotation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action, notes } = req.body; // action: 'Accept' | 'Reject' | 'Revision Requested'

    const quotation = mockDataStore.quotations.find(q => q.id === id);

    if (!quotation) {
      return res.status(404).json({ success: false, message: 'Quotation not found.' });
    }

    if (quotation.client_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (action === 'Accept') {
      quotation.status = 'Accepted';
      
      // Update related request status
      const reqObj = mockDataStore.project_requests.find(r => r.id === quotation.request_id);
      if (reqObj) reqObj.status = 'Client Accepted';

      // Notify Admin
      mockDataStore.notifications.unshift({
        id: 'n' + Date.now().toString(16),
        user_id: 'a1000000-0000-0000-0000-000000000001',
        title: 'Quotation Accepted!',
        message: `Client ${req.user.full_name} accepted quotation ${quotation.quote_number}.`,
        link: '/admin/quotations.html',
        read_status: false,
        created_at: new Date().toISOString()
      });
    } else if (action === 'Reject') {
      quotation.status = 'Rejected';
    } else {
      quotation.status = 'Revision Requested';
    }

    return res.json({ success: true, message: `Quotation response recorded as ${quotation.status}.`, quotation });
  } catch (error) {
    next(error);
  }
};
