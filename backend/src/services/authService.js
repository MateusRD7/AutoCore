const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const JWT_SECRET = process.env.JWT_SECRET || 'oficina-secret-key-mudar-em-producao';
const SALT_ROUNDS = 10;

const authService = {
  async register({ name, email, password, role }) {
    const existing = userModel.findByEmail(email);
    if (existing) {
      const err = new Error('Email já cadastrado.');
      err.statusCode = 409;
      throw err;
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    return userModel.create({ name, email, password: hashedPassword, role });
  },

  async login({ email, password }) {
    const user = userModel.findByEmail(email);
    if (!user) {
      const err = new Error('Email ou senha inválidos.');
      err.statusCode = 401;
      throw err;
    }

    if (!user.active) {
      const err = new Error('Usuário desativado. Contate o administrador.');
      err.statusCode = 403;
      throw err;
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      const err = new Error('Email ou senha inválidos.');
      err.statusCode = 401;
      throw err;
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    };
  },

  list() {
    return userModel.findAll();
  },

  getById(id) {
    const user = userModel.findById(id);
    if (!user) {
      const err = new Error('Usuário não encontrado.');
      err.statusCode = 404;
      throw err;
    }
    return user;
  },

  update(id, data) {
    const user = userModel.findById(id);
    if (!user) {
      const err = new Error('Usuário não encontrado.');
      err.statusCode = 404;
      throw err;
    }
    return userModel.update(id, data);
  },

  async changePassword(id, currentPassword, newPassword) {
    const user = userModel.findById(id);
    if (!user) {
      const err = new Error('Usuário não encontrado.');
      err.statusCode = 404;
      throw err;
    }


    if (currentPassword) {
      const valid = await bcrypt.compare(currentPassword, user.password);
      if (!valid) {
        const err = new Error('Senha atual inválida.');
        err.statusCode = 401;
        throw err;
      }
    }

    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
    userModel.updatePassword(id, hashedPassword);
    return { message: 'Senha alterada com sucesso.' };
  },

  delete(id) {
    const user = userModel.findById(id);
    if (!user) {
      const err = new Error('Usuário não encontrado.');
      err.statusCode = 404;
      throw err;
    }
    userModel.delete(id);
    return { message: 'Usuário removido com sucesso.' };
  }
};

module.exports = authService;