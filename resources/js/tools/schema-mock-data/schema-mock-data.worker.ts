import { serve } from '@/lib/worker/serve';
import { generateMockData } from './lib/generate';
import type { SchemaMockDataRequest, SchemaMockDataResult } from './types';

serve<SchemaMockDataRequest, SchemaMockDataResult>((payload) =>
    generateMockData(payload),
);
