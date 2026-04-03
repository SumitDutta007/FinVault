// src/modules/records/record.routes.js
import { Router } from 'express';
import {
  listRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
} from './record.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import {
  listRecordsSchema,
  recordIdSchema,
  createRecordSchema,
  updateRecordSchema,
} from './record.schema.js';

const router = Router();

router.use(authenticate);

router.get('/',     authorize('viewer'),  validate(listRecordsSchema),  listRecords);
router.get('/:id',  authorize('viewer'),  validate(recordIdSchema),     getRecordById);
router.post('/',    authorize('admin'),   validate(createRecordSchema), createRecord);
router.patch('/:id',authorize('admin'),   validate(updateRecordSchema), updateRecord);
router.delete('/:id',authorize('admin'),  validate(recordIdSchema),     deleteRecord);

export default router;