import { Router } from 'express';
import { getPublicConfig } from '../controllers/configController.js';
import { postEstimate } from '../controllers/estimateController.js';

const router = Router();

router.get('/config', getPublicConfig);
router.post('/estimate', postEstimate);

export default router;
