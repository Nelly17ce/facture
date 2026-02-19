import express from 'express';
import {
  getAllDeliveryNotes,
  getDeliveryNoteById,
  createDeliveryNote,
  updateDeliveryNote,
  deleteDeliveryNote,
  updateDeliveryNoteStatus,
} from '../controllers/deliveryNoteController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, getAllDeliveryNotes);
router.get('/:id', authMiddleware, getDeliveryNoteById);
router.post('/', authMiddleware, createDeliveryNote);
router.put('/:id', authMiddleware, updateDeliveryNote);
router.delete('/:id', authMiddleware, deleteDeliveryNote);
router.patch('/:id/status', authMiddleware, updateDeliveryNoteStatus);

export default router;
