const { mockDataStore } = require('../config/supabase');
const { sanitizeInput } = require('../utils/validation');

// GET MESSAGES FOR A USER CONVERSATION
exports.getMessages = async (req, res, next) => {
  try {
    const userId = req.user.id;
    let messages = mockDataStore.messages.filter(m => m.sender_id === userId || m.receiver_id === userId);

    if (req.user.role === 'admin') {
      messages = mockDataStore.messages;
    }

    return res.json({ success: true, count: messages.length, messages });
  } catch (error) {
    next(error);
  }
};

// SEND MESSAGE
exports.sendMessage = async (req, res, next) => {
  try {
    const senderId = req.user.id;
    const { receiver_id, project_id, message, attachment_url } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: 'Message text is required.' });
    }

    // Default receiver if client messaging -> Admin
    let targetReceiver = receiver_id;
    if (!targetReceiver && req.user.role === 'client') {
      const adminUser = mockDataStore.users.find(u => u.role === 'admin');
      targetReceiver = adminUser ? adminUser.id : 'a1000000-0000-0000-0000-000000000001';
    }

    const newMessage = {
      id: 'm' + Date.now().toString(16) + '0000000000',
      conversation_id: 'conv-100',
      sender_id: senderId,
      sender_name: req.user.full_name,
      receiver_id: targetReceiver,
      project_id: project_id || null,
      message: sanitizeInput(message),
      attachment_url: attachment_url || null,
      read_status: false,
      created_at: new Date().toISOString()
    };

    mockDataStore.messages.push(newMessage);

    // Notify Receiver
    mockDataStore.notifications.unshift({
      id: 'n' + Date.now().toString(16),
      user_id: targetReceiver,
      title: 'New Message',
      message: `${req.user.full_name}: "${message.substring(0, 40)}..."`,
      link: req.user.role === 'client' ? '/admin/messages.html' : '/client/messages.html',
      read_status: false,
      created_at: new Date().toISOString()
    });

    return res.status(201).json({ success: true, message: 'Message sent.', data: newMessage });
  } catch (error) {
    next(error);
  }
};
