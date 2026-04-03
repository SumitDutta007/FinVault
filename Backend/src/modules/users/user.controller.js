// src/modules/users/user.controller.js
import * as userService from './user.service.js';
import { sendSuccess } from '../../utils/response.js';

export const listUsers = async (req, res, next) => {
  try {
    const { users, meta } = await userService.listUsers(req.query);
    sendSuccess(res, { users }, 200, meta);
  } catch (err) { next(err); }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    sendSuccess(res, { user });
  } catch (err) { next(err); }
};

export const updateUser = async (req, res, next) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);
    sendSuccess(res, { user });
  } catch (err) { next(err); }
};

export const deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id, req.user.id);
    sendSuccess(res, { message: 'User deleted successfully' });
  } catch (err) { next(err); }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await userService.getMe(req.user.id);
    sendSuccess(res, { user });
  } catch (err) { next(err); }
};

export const updateMe = async (req, res, next) => {
  try {
    const user = await userService.updateMe(req.user.id, req.body);
    sendSuccess(res, { user });
  } catch (err) { next(err); }
};