import express from 'express';
import {
  getAllQuotes,
  getQuoteById,
  createQuote,
  updateQuote,
  deleteQuote,
  updateQuoteStatus,
} from '../controllers/quoteController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, getAllQuotes);
router.get('/:id', authMiddleware, getQuoteById);
router.post('/', authMiddleware, createQuote);
router.put('/:id', authMiddleware, updateQuote);
router.delete('/:id', authMiddleware, deleteQuote);
router.patch('/:id/status', authMiddleware, updateQuoteStatus);

export default router;
