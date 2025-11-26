import { Request, Response } from 'express';
import cryptoService from './crypto.service';
import { asyncHandler } from '../../utils/asyncHandler';

export class CryptoController {
  getBalance = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params as { userId: string };
    const balance = await cryptoService.getBalance(userId);
    res.json(balance);
  });

  claim = asyncHandler(async (req: Request, res: Response) => {
    const result = await cryptoService.claimCrypto(req.body);
    res.json(result);
  });

  getHistory = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params as { userId: string };
    const history = await cryptoService.getHistory(userId);
    res.json(history);
  });
}

const cryptoController = new CryptoController();

export default cryptoController;

