import { createHandler } from '../../server/customer.js';
import { deleteAuthUser, getFirebaseConfig, verifyToken } from '../../server/google.js';

export default createHandler({ getConfig: getFirebaseConfig, verifyToken, deleteAuthUser });
