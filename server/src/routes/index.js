import { Router } from 'express';
import healthRoutes from '../modules/health/health.routes.js';

const router = Router();

router.use('/health', healthRoutes);

// Phase 1  router.use('/auth', authRoutes);
// Phase 1  router.use('/users', userRoutes);
// Phase 2  router.use('/items', itemRoutes);
// Phase 4  router.use('/claims', claimRoutes);
// Phase 5  router.use('/conversations', conversationRoutes);
// Phase 5  router.use('/notifications', notificationRoutes);
// Phase 6  router.use('/admin', adminRoutes);
// Phase 8  router.use('/ai', aiRoutes);

export default router;
