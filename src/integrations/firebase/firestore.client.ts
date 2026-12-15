import { getFirebaseFirestore } from '../../config/firebase';
import { AppError } from '../../common/errors/AppError';
import { ErrorCodes } from '../../common/constants/error-codes';

export function firestoreClient() {
  const firestore = getFirebaseFirestore();
  if (!firestore) {
    throw new AppError(503, 'Firestore is not configured', ErrorCodes.EXTERNAL_SERVICE_ERROR);
  }
  return firestore;
}
