// Emergency Contacts Service
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  doc, 
  getDocs, 
  query, 
  where 
} from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Add emergency contact
 */
export const addEmergencyContact = async (userId, contactData) => {
  try {
    const contactRef = await addDoc(collection(db, 'emergency_contacts'), {
      userId,
      name: contactData.name,
      phone: contactData.phone,
      email: contactData.email,
      relationship: contactData.relationship,
      createdAt: new Date().toISOString()
    });

    return { success: true, contactId: contactRef.id };
  } catch (error) {
    console.error('Error adding contact:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get all emergency contacts for a user
 */
export const getEmergencyContacts = async (userId) => {
  try {
    const q = query(
      collection(db, 'emergency_contacts'),
      where('userId', '==', userId)
    );
    
    const querySnapshot = await getDocs(q);
    const contacts = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return { success: true, data: contacts };
  } catch (error) {
    console.error('Error fetching contacts:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Update emergency contact
 */
export const updateEmergencyContact = async (contactId, contactData) => {
  try {
    const contactRef = doc(db, 'emergency_contacts', contactId);
    await updateDoc(contactRef, {
      name: contactData.name,
      phone: contactData.phone,
      email: contactData.email,
      relationship: contactData.relationship,
      updatedAt: new Date().toISOString()
    });

    return { success: true };
  } catch (error) {
    console.error('Error updating contact:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Delete emergency contact
 */
export const deleteEmergencyContact = async (contactId) => {
  try {
    await deleteDoc(doc(db, 'emergency_contacts', contactId));
    return { success: true };
  } catch (error) {
    console.error('Error deleting contact:', error);
    return { success: false, error: error.message };
  }
};
