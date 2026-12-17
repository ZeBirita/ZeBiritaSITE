import { createHandler } from '../../server/menu.js';
import { getConfig, verifyToken, readSheets, writeCells } from '../../server/google.js';

export default createHandler({ getConfig, verifyToken, readSheets, writeCells });
