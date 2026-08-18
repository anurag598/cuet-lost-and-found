import { Router } from 'express';
import { getHealth, getMeta } from './health.controller.js';

const router = Router();

router.get('/', getHealth);
router.get('/meta', getMeta);

export default router;
