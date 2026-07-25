const authService = require('../services/authService');

const authController = {
  async register(req, res, next) {
    try {
      const user = await authService.register(req.body);
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios.' });
      }
      const result = await authService.login({ email, password });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  me(req, res) {
    res.json(req.user);
  },

  list(req, res, next) {
    try {
      const users = authService.list();
      res.json(users);
    } catch (err) {
      next(err);
    }
  },

  getById(req, res, next) {
    try {
      const user = authService.getById(Number(req.params.id));
      res.json(user);
    } catch (err) {
      next(err);
    }
  },

  update(req, res, next) {
    try {
      const user = authService.update(Number(req.params.id), req.body);
      res.json(user);
    } catch (err) {
      next(err);
    }
  },

  changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      if (!newPassword) {
        return res.status(400).json({ error: 'Nova senha é obrigatória.' });
      }
      authService.changePassword(Number(req.params.id), currentPassword, newPassword)
        .then(result => res.json(result))
        .catch(next);
    } catch (err) {
      next(err);
    }
  },

  delete(req, res, next) {
    try {
      const result = authService.delete(Number(req.params.id));
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = authController;