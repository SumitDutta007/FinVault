// src/modules/users/user.routes.js
import { Router } from 'express';
import * as userController from './user.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import {
  listUsersSchema,
  updateUserSchema,
  updateMeSchema,
  userIdSchema,
} from './user.schema.js';

const router = Router();

// All user routes require authentication
router.use(authenticate);

// Own profile — any authenticated user
router.get('/me',  getMe);
router.patch('/me', validate(updateMeSchema), updateMe);

// Admin-only routes
router.get('/',     authorize('admin'), validate(listUsersSchema),  listUsers);
router.get('/:id',  authorize('admin'), validate(userIdSchema),     getUserById);
router.patch('/:id',authorize('admin'), validate(updateUserSchema), updateUser);
router.delete('/:id',authorize('admin'), validate(userIdSchema),    deleteUser);

// Fix: import controller functions directly for named routes
import {
  listUsers,
  getUserById,
  updateUser,
  deleteUser,
  getMe,
  updateMe,
} from './user.controller.js';

export default router;