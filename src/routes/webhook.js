import { Router } from 'express';
import { webhookController } from '../controllers/webhookController.js';

const router = Router();

router.get('/', webhookController.verify);
router.post('/', webhookController.receive);

export const webhookRouter = router;
