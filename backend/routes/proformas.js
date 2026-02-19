import express from 'express';
import {
  getAllProformas,
  getProformaById,
  createProforma,
  updateProforma,
  deleteProforma,
  updateProformaStatus,
} from '../controllers/proformaController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, getAllProformas);
router.get('/:id', authMiddleware, getProformaById);
router.post('/', authMiddleware, createProforma);
router.put('/:id', authMiddleware, updateProforma);
router.delete('/:id', authMiddleware, deleteProforma);
router.patch('/:id/status', authMiddleware, updateProformaStatus);

export default router;
