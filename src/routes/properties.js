import { Router } from 'express';
import { handlePropertySearch } from '../controllers/propertyController.js';

const router = Router();

router.get('/search', handlePropertySearch);

export const propertyRouter = router;
