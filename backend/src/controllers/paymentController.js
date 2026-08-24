const { mockDataStore } = require('../config/supabase');
const { sanitizeInput } = require('../utils/validation');

// CLIENT: SUBMIT PAYMENT RECORD
exports.createPayment = async (req, res, next) => {
  try {
    const clientId = req.user.id;
    const { project_id, quotation_id, amount, payment_method, reference, notes } = req.body;

    if (!project_id || !amount || !reference) {
      return res.status(400).json({ success: false, message: 'Project ID, payment amount, and bank reference string are required.' });
    }

    const project = mockDataStore.projects.find(p => p.id === project_id);

    const paymentIdCode = `PAY-NGN-${Math.floor(100000 + Math.random() * 900000)}`;

    const newPayment = {
      id: 'pay' + Date.now().toString(16) + '0000000000',
      payment_id_code: paymentIdCode,
      client_id: clientId,
      client_name: req.user.full_name,
      project_id,
      project_title: project ? project.title : 'Construction Project',
      quotation_id: quotation_id || null,
      amount: Number(amount),
      payment_method: sanitizeInput(payment_method || 'Bank Transfer'),
      reference: sanitizeInput(reference),
      status: 'Pending',
      notes: sanitizeInput(notes || ''),
      payment_date: new Date().toISOString()
    };

    mockDataStore.payments.unshift(newPayment);

    // Notify Admin
    mockDataStore.notifications.unshift({
      id: 'n' + Date.now().toString(16),
      user_id: 'a1000000-0000-0000-0000-000000000001',
      title: 'New Payment Submission',
      message: `Payment reference ${reference} (₦${amount}) submitted by ${req.user.full_name}.`,
      link: '/admin/payments.html',
      read_status: false,
      created_at: new Date().toISOString()
    });

    return res.status(201).json({
      success: true,
      message: 'Payment submission received. Admin will verify reference details shortly.',
      payment: newPayment
    });
  } catch (error) {
    next(error);
  }
};

// GET PAYMENTS
exports.getPayments = async (req, res, next) => {
  try {
    let payments = [...mockDataStore.payments];

    if (req.user.role !== 'admin') {
      payments = payments.filter(p => p.client_id === req.user.id);
    }

    return res.json({ success: true, count: payments.length, payments });
  } catch (error) {
    next(error);
  }
};

// ADMIN: VERIFY OR REJECT PAYMENT
exports.verifyPayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body; // status: 'Verified' | 'Rejected'

    const payment = mockDataStore.payments.find(p => p.id === id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    payment.status = status || 'Verified';
    if (notes) payment.notes = sanitizeInput(notes);

    // Notify Client
    mockDataStore.notifications.unshift({
      id: 'n' + Date.now().toString(16),
      user_id: payment.client_id,
      title: `Payment ${payment.status}`,
      message: `Your payment of ₦${payment.amount.toLocaleString()} (Ref: ${payment.reference}) has been ${payment.status.toLowerCase()}.`,
      link: '/client/payments.html',
      read_status: false,
      created_at: new Date().toISOString()
    });

    return res.json({ success: true, message: `Payment record ${payment.status.toLowerCase()} successfully.`, payment });
  } catch (error) {
    next(error);
  }
};
