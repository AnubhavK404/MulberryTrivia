import { handle } from '@hono/node-server/vercel';
import app from '../src/server/api';

export default handle(app);
