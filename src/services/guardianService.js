// Guardian Service - Link guardians to monitor emergencies in real-time
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where,
  onSnapshot,
  doc,
  deleteDoc,
  updateDoc
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Audio } from 'expo-av';

/**
 * Link a guardian to a user (parent-child relationship)
 */
export const linkGuardian = async (userId, guardianEmail, guardianName) => {
  try {
    // Check if guardian already exists
    const q = query(
      collection(db, 'guardians'),
      where('userId', '==', userId),
      where('guardianEmail', '==', guardianEmail)
    );
    const existing = await getDocs(q);
    
    if (!existing.empty) {
      return { success: false, error: 'Guardian already linked' };
    }

    await addDoc(collection(db, 'guardians'), {
      userId,
      guardianEmail,
      guardianName,
      linkedAt: new Date().toISOString(),
      status: 'active'
    });

    return { success: true };
  } catch (error) {
    console.error('Error linking guardian:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get all guardians for a user
 */
export const getGuardians = async (userId) => {
  try {
    const q = query(
      collection(db, 'guardians'),
      where('userId', '==', userId),
      where('status', '==', 'active')
    );
    const snapshot = await getDocs(q);
    const guardians = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return { success: true, data: guardians };
  } catch (error) {
    console.error('Error fetching guardians:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get all users this guardian is monitoring
 */
export const getMonitoredUsers = async (guardianEmail) => {
  try {
    const q = query(
      collection(db, 'guardians'),
      where('guardianEmail', '==', guardianEmail),
      where('status', '==', 'active')
    );
    const snapshot = await getDocs(q);
    const users = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return { success: true, data: users };
  } catch (error) {
    console.error('Error fetching monitored users:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Remove guardian link
 */
export const removeGuardian = async (guardianId) => {
  try {
    await deleteDoc(doc(db, 'guardians', guardianId));
    return { success: true };
  } catch (error) {
    console.error('Error removing guardian:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Listen to active emergencies for users this guardian monitors
 */
export const subscribeToGuardianEmergencies = (guardianEmail, onEmergency) => {
  // Track the time when monitoring starts
  const monitoringStartTime = Date.now();
  
  // First get all users this guardian monitors
  getMonitoredUsers(guardianEmail).then(result => {
    if (!result.success || result.data.length === 0) {
      console.log('[Guardian] No monitored users found');
      return;
    }

    const userIds = result.data.map(u => u.userId);
    console.log('[Guardian] Monitoring emergencies for:', userIds);
    
    // Listen to all active emergencies (no time filter to avoid index requirement)
    const q = query(
      collection(db, 'emergency_events'),
      where('userId', 'in', userIds),
      where('status', '==', 'active')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const emergency = { id: change.doc.id, ...change.doc.data() };
          
          // Only trigger for emergencies created AFTER we started monitoring
          const emergencyTime = new Date(emergency.startTime).getTime();
          if (emergencyTime > monitoringStartTime) {
            console.log('[Guardian] 🚨 NEW EMERGENCY:', emergency);
            onEmergency(emergency);
          } else {
            console.log('[Guardian] Ignoring old emergency:', emergency.id);
          }
        }
      });
    });

    return unsubscribe;
  });
};

/**
 * Listen to location updates for a specific emergency
 */
export const subscribeToEmergencyUpdates = (emergencyId, onUpdate) => {
  const q = query(
    collection(db, 'location_updates'),
    where('emergencyId', '==', emergencyId)
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === 'added') {
        const update = change.doc.data();
        onUpdate(update);
      }
    });
  });

  return unsubscribe;
};

/**
 * Acknowledge emergency (guardian has seen it)
 */
export const acknowledgeEmergency = async (emergencyId, guardianEmail) => {
  try {
    const emergencyRef = doc(db, 'emergency_events', emergencyId);
    await updateDoc(emergencyRef, {
      acknowledgedBy: guardianEmail,
      acknowledgedAt: new Date().toISOString()
    });
    return { success: true };
  } catch (error) {
    console.error('Error acknowledging emergency:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Play loud alarm sound on guardian device
 */
let alarmSound = null;

export const playAlarmSound = async () => {
  try {
    // Just use vibration since audio URLs can fail
    // Vibration is handled by GuardianAlertScreen
    console.log('[Guardian] Alarm triggered (vibration only)');
    return { success: true };
  } catch (error) {
    console.error('Error playing alarm:', error);
    return { success: false, error: error.message };
  }
};

export const stopAlarmSound = async () => {
  try {
    // Nothing to stop since we're using vibration only
    return { success: true };
  } catch (error) {
    console.error('Error stopping alarm:', error);
    return { success: false, error: error.message };
  }
};
