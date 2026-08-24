const { mockDataStore } = require('../config/supabase');

// GET USER NOTIFICATIONS
exports.getNotifications = async (req, res, next) => {
  try {
    const notifications = mockDataStore.notifications.filter(n => n.user_id === req.user.id);
    const unreadCount = notifications.filter(n => !n.read_status).length;

    return res.json({ success: true, count: notifications.length, unreadCount, notifications });
  } catch (error) {
    next(error);
  }
};

// MARK NOTIFICATION AS READ
exports.markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notif = mockDataStore.notifications.find(n => n.id === id);

    if (notif) {
      notif.read_status = true;
    }

    return res.json({ success: true, message: 'Notification marked as read.' });
  } catch (error) {
    next(error);
  }
};
