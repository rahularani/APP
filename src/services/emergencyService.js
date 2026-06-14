// Emergency Service - Core SOS functionality
import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  getDocs, 
  query, 
  where
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase/config';
import { sendEmergencyAlert } from './notificationService';

/**
 * Trigger SOS Alert
 * Creates an emergency event and notifies all emergency contacts
 */
export const triggerSOS = async (userId, location, triggerType = 'manual', userName = 'User') => {
  try {
    // Create emergency event
    const emergencyRef = await addDoc(collection(db, 'emergency_events'), {
      userId,
      userName,
      triggerType, // 'manual', 'codeword', 'volume', 'gesture'
      status: 'active',
      startTime: new Date().toISOString(),
      startLocation: {
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy
      },
      endTime: null,
      recordingUrl: null
    });

    const emergId = emergencyRef.id;

    // Fetch contacts and send SMS to each via Twilio
    const contactsQuery = query(
      collection(db, 'emergency_contacts'),
      where('userId', '==', userId)
    );
    const contactsSnapshot = await getDocs(contactsQuery);

    const smsPromises = contactsSnapshot.docs.map((contactDoc) => {
      const contact = contactDoc.data();
      return sendEmergencyAlert(contact.phone, contact.email, location, emergId);
    });

    // Fire all SMS in parallel — don't await so SOS activates immediately
    Promise.all(smsPromises)
      .then((results) => {
        const sent   = results.filter((r) => r.success).length;
        const failed = results.filter((r) => !r.success).length;
        console.log(`[SOS] SMS — sent: ${sent}, failed: ${failed}`);
      })
      .catch((e) => console.error('[SOS] SMS batch error:', e.message));

    return { 
      success: true, 
      emergencyId: emergId
    };
  } catch (error) {
    console.error('Error triggering SOS:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Update location during active emergency
 */
export const updateEmergencyLocation = async (emergencyId, location) => {
  try {
    // Add location update to location_updates collection
    await addDoc(collection(db, 'location_updates'), {
      emergencyId,
      latitude: location.latitude,
      longitude: location.longitude,
      accuracy: location.accuracy,
      timestamp: new Date().toISOString()
    });

    return { success: true };
  } catch (error) {
    console.error('Error updating location:', error);
    return { success: false, error: error.message };
  }
};

/**
 * End SOS Alert
 */
export const endSOS = async (emergencyId) => {
  try {
    const emergencyRef = doc(db, 'emergency_events', emergencyId);
    await updateDoc(emergencyRef, {
      status: 'resolved',
      endTime: new Date().toISOString()
    });

    return { success: true };
  } catch (error) {
    console.error('Error ending SOS:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Upload audio recording to Firebase Storage
 */
export const uploadAudioRecording = async (emergencyId, audioUri) => {
  try {
    const response = await fetch(audioUri);
    if (!response.ok) {
      throw new Error(`Failed to fetch audio file: ${response.status}`);
    }
    const blob = await response.blob();

    const storageRef = ref(storage, `recordings/${emergencyId}.m4a`);

    // Set correct metadata so Firebase Storage accepts the file
    const metadata = { contentType: 'audio/m4a' };
    await uploadBytes(storageRef, blob, metadata);

    const downloadUrl = await getDownloadURL(storageRef);

    const emergencyRef = doc(db, 'emergency_events', emergencyId);
    await updateDoc(emergencyRef, { recordingUrl: downloadUrl });

    return { success: true, url: downloadUrl };
  } catch (error) {
    // Silently log and return error - this is non-critical functionality
    console.warn('[Storage] Recording upload failed:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Get emergency history for a user
 * Note: sorted client-side to avoid requiring a Firestore composite index
 * on (userId, startTime). If you add the index via the Firebase console,
 * you can restore the orderBy clause.
 */
export const getEmergencyHistory = async (userId) => {
  try {
    const q = query(
      collection(db, 'emergency_events'),
      where('userId', '==', userId)
    );
    
    const querySnapshot = await getDocs(q);
    const history = querySnapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => new Date(b.startTime) - new Date(a.startTime)); // desc

    return { success: true, data: history };
  } catch (error) {
    console.error('Error fetching history:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get location updates for an emergency event
 * Note: sorted client-side to avoid requiring a composite index
 */
export const getLocationUpdates = async (emergencyId) => {
  try {
    const q = query(
      collection(db, 'location_updates'),
      where('emergencyId', '==', emergencyId)
    );
    
    const querySnapshot = await getDocs(q);
    const locations = querySnapshot.docs
      .map(doc => doc.data())
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)); // asc

    return { success: true, data: locations };
  } catch (error) {
    console.error('Error fetching locations:', error);
    return { success: false, error: error.message };
  }
};
