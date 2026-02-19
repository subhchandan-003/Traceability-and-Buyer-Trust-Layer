/**
 * Role-based access control middleware.
 * Usage: rbac('ADMIN', 'QA')  — allows any of the listed roles.
 */
const rbac = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ error: 'Insufficient permissions for this action' });
    }
    next();
  };
};

module.exports = rbac;
