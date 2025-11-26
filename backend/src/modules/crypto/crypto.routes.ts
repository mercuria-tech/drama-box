import { Router } from 'express';
import cryptoController from './crypto.controller';
import { validateRequest } from '../../middleware/validateRequest';
import {
  getBalanceParamsSchema,
  claimCryptoSchema,
  getHistoryParamsSchema,
} from './dto/crypto.dto';

const router = Router();

router.get(
  '/crypto/balance/:userId',
  validateRequest(getBalanceParamsSchema),
  cryptoController.getBalance
);

router.post(
  '/crypto/claim',
  validateRequest(claimCryptoSchema),
  cryptoController.claim
);

router.get(
  '/crypto/history/:userId',
  validateRequest(getHistoryParamsSchema),
  cryptoController.getHistory
);

export default router;

