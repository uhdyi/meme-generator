import { init } from '@instantdb/react';

const APP_ID = '36365704-633d-4cb5-ad6a-484ff0316fff';

// InstantDB React - schema is optional and can be inferred from usage
// For now, we'll initialize without explicit schema
export const db = init({
  appId: APP_ID,
});

