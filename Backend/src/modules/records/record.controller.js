// src/modules/records/record.controller.js
import * as recordService from './record.service.js';
import { sendSuccess } from '../../utils/response.js';

export const listRecords = async (req, res, next) => {
  try {
    const { records, meta } = await recordService.listRecords(req.query);
    sendSuccess(res, { records }, 200, meta);
  } catch (err) { next(err); }
};

export const getRecordById = async (req, res, next) => {
  try {
    const record = await recordService.getRecordById(req.params.id);
    sendSuccess(res, { record });
  } catch (err) { next(err); }
};

export const createRecord = async (req, res, next) => {
  try {
    const record = await recordService.createRecord(req.body, req.user.id);
    sendSuccess(res, { record }, 201);
  } catch (err) { next(err); }
};

export const updateRecord = async (req, res, next) => {
  try {
    const record = await recordService.updateRecord(
      req.params.id, req.body, req.user.id
    );
    sendSuccess(res, { record });
  } catch (err) { next(err); }
};

export const deleteRecord = async (req, res, next) => {
  try {
    await recordService.deleteRecord(req.params.id, req.user.id);
    sendSuccess(res, { message: 'Record deleted successfully' });
  } catch (err) { next(err); }
};