import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  onSnapshot,
  serverTimestamp,
  where,
  limit
} from 'firebase/firestore';
import { db } from './firebase';

// Collections
const REQUESTS_COLLECTION = 'requests';
const RESPONSES_COLLECTION = 'responses';

// Database service class
export class DatabaseService {
  
  // Add a new request
  static async addRequest(requestData) {
    try {
      const docRef = await addDoc(collection(db, REQUESTS_COLLECTION), {
        ...requestData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        responses: [],
        reportCount: 0,
        isHidden: false
      });
      return docRef.id;
    } catch (error) {
      console.error('Error adding request:', error);
      throw error;
    }
  }

  // Get all requests (real-time listener)
  static subscribeToRequests(callback) {
    const q = query(
      collection(db, REQUESTS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(50) // Limit to recent 50 requests
    );

    return onSnapshot(q, (snapshot) => {
      const requests = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        requests.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toMillis() || Date.now(),
          updatedAt: data.updatedAt?.toMillis() || Date.now()
        });
      });
      callback(requests);
    });
  }

  // Add response to a request
  static async addResponse(requestId, responseData) {
    try {
      // Add response to responses collection
      const responseRef = await addDoc(collection(db, RESPONSES_COLLECTION), {
        ...responseData,
        requestId,
        createdAt: serverTimestamp(),
        reportCount: 0,
        isHidden: false
      });

      // Update request status to in-progress
      const requestRef = doc(db, REQUESTS_COLLECTION, requestId);
      await updateDoc(requestRef, {
        status: 'in-progress',
        updatedAt: serverTimestamp()
      });

      return responseRef.id;
    } catch (error) {
      console.error('Error adding response:', error);
      throw error;
    }
  }

  // Get responses for a request (real-time)
  static subscribeToResponses(requestId, callback) {
    const q = query(
      collection(db, RESPONSES_COLLECTION),
      where('requestId', '==', requestId),
      orderBy('createdAt', 'asc')
    );

    return onSnapshot(q, (snapshot) => {
      const responses = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        responses.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toMillis() || Date.now()
        });
      });
      callback(responses);
    });
  }

  // Update request status
  static async updateRequestStatus(requestId, status) {
    try {
      const requestRef = doc(db, REQUESTS_COLLECTION, requestId);
      await updateDoc(requestRef, {
        status,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating request status:', error);
      throw error;
    }
  }

  // Report content (request or response)
  static async reportContent(contentId, isResponse = false) {
    try {
      const collectionName = isResponse ? RESPONSES_COLLECTION : REQUESTS_COLLECTION;
      const contentRef = doc(db, collectionName, contentId);
      
      // Get current document to increment report count
      const contentDoc = await getDocs(query(collection(db, collectionName), where('__name__', '==', contentId)));
      
      if (!contentDoc.empty) {
        const currentData = contentDoc.docs[0].data();
        const newReportCount = (currentData.reportCount || 0) + 1;
        
        await updateDoc(contentRef, {
          reportCount: newReportCount,
          isHidden: newReportCount >= 2, // Hide after 2 reports
          updatedAt: serverTimestamp()
        });
      }
    } catch (error) {
      console.error('Error reporting content:', error);
      throw error;
    }
  }

  // Delete request (withdraw)
  static async deleteRequest(requestId) {
    try {
      // Delete all responses first
      const responsesQuery = query(
        collection(db, RESPONSES_COLLECTION),
        where('requestId', '==', requestId)
      );
      const responsesSnapshot = await getDocs(responsesQuery);
      
      const deletePromises = responsesSnapshot.docs.map(doc => 
        deleteDoc(doc.ref)
      );
      await Promise.all(deletePromises);

      // Delete the request
      await deleteDoc(doc(db, REQUESTS_COLLECTION, requestId));
    } catch (error) {
      console.error('Error deleting request:', error);
      throw error;
    }
  }

  // Check rate limiting
  static async checkRateLimit(userId, category, limitHours) {
    try {
      const cutoffTime = new Date(Date.now() - (limitHours * 60 * 60 * 1000));
      
      const q = query(
        collection(db, REQUESTS_COLLECTION),
        where('authorId', '==', userId),
        where('category', '==', category),
        where('createdAt', '>=', cutoffTime)
      );

      const snapshot = await getDocs(q);
      return snapshot.empty; // Return true if can post (no recent posts)
    } catch (error) {
      console.error('Error checking rate limit:', error);
      return true; // Allow posting if check fails
    }
  }
}

export default DatabaseService;