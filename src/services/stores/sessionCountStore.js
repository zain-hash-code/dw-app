/**
 * @fileoverview Session Count Store - Zustand State Management
 * 
 * This store manages driving session counts per student for instructors.
 * It provides a centralized way to track how many sessions each student
 * has completed, which is used throughout the app for:
 * - Determining if students are eligible for PDF report generation (7+ sessions)
 * - Preventing creation of sessions beyond the limit
 * - Displaying session progress indicators
 * 
 * The store is loaded once on the instructor dashboard and used across
 * all components that need session count information.
 * 
 * @module services/stores/sessionCountStore
 */

import { create } from 'zustand';

/**
 * Session Count Store
 * Manages driving session counts per student for the instructor
 * Loaded once on dashboard and used across the app
 */
const useSessionCountStore = create((set, get) => ({
  // Map of studentId -> session count
  sessionCounts: new Map(),
  
  // Whether counts have been loaded from API
  isLoaded: false,
  
  // Loading state
  isLoading: false,

  /**
   * Set all session counts (called from dashboard)
   * @param {Map} counts - Map of studentId -> count
   */
  setSessionCounts: (counts) => {
    console.log('📊 Setting session counts:', counts);
    set({ 
      sessionCounts: new Map(counts), 
      isLoaded: true, 
      isLoading: false 
    });
  },

  /**
   * Set loading state
   * @param {boolean} loading - Loading state
   */
  setLoading: (loading) => set({ isLoading: loading }),

  /**
   * Get session count for a specific student
   * @param {string} studentId - Student ID
   * @returns {number} Session count (0 if not found)
   */
  getStudentSessionCount: (studentId) => {
    const { sessionCounts } = get();
    const count = sessionCounts.get(studentId) || 0;
    console.log(`📈 Student ${studentId} has ${count} sessions`);
    return count;
  },

  /**
   * Check if student has completed 7+ sessions (eligible for PDF generation)
   * @param {string} studentId - Student ID
   * @returns {boolean} True if >= 7 sessions
   */
  hasCompletedSessions: (studentId) => {
    const count = get().getStudentSessionCount(studentId);
    return count >= 7;
  },

  /**
   * Check if student has reached session limit (cannot create more sessions)
   * @param {string} studentId - Student ID
   * @returns {boolean} True if >= 7 sessions (limit reached)
   */
  hasReachedSessionLimit: (studentId) => {
    const count = get().getStudentSessionCount(studentId);
    return count >= 7;
  },

  /**
   * Increment session count for a student (after creating new session)
   * @param {string} studentId - Student ID
   */
  incrementSessionCount: (studentId) => {
    const { sessionCounts } = get();
    const newCounts = new Map(sessionCounts);
    const currentCount = newCounts.get(studentId) || 0;
    newCounts.set(studentId, currentCount + 1);
    console.log(`➕ Incremented ${studentId} sessions: ${currentCount} -> ${currentCount + 1}`);
    set({ sessionCounts: newCounts });
  },

  /**
   * Decrement session count for a student (after deleting session)
   * @param {string} studentId - Student ID
   */
  decrementSessionCount: (studentId) => {
    const { sessionCounts } = get();
    const newCounts = new Map(sessionCounts);
    const currentCount = newCounts.get(studentId) || 0;
    const newCount = Math.max(0, currentCount - 1);
    newCounts.set(studentId, newCount);
    console.log(`➖ Decremented ${studentId} sessions: ${currentCount} -> ${newCount}`);
    set({ sessionCounts: newCounts });
  },

  /**
   * Update session count for multiple students (after creating session with pairs)
   * @param {Array} studentIds - Array of student IDs
   */
  incrementMultipleStudents: (studentIds) => {
    const { sessionCounts } = get();
    const newCounts = new Map(sessionCounts);
    
    studentIds.forEach(studentId => {
      if (studentId) {
        const currentCount = newCounts.get(studentId) || 0;
        newCounts.set(studentId, currentCount + 1);
        console.log(`➕ Incremented ${studentId} sessions: ${currentCount} -> ${currentCount + 1}`);
      }
    });
    
    set({ sessionCounts: newCounts });
  },

  /**
   * Clear all session counts (on logout or instructor change)
   */
  clearCounts: () => {
    console.log('🗑️ Clearing session counts');
    set({ 
      sessionCounts: new Map(), 
      isLoaded: false, 
      isLoading: false 
    });
  },

  /**
   * Get all students with their session counts (for debugging/display)
   * @returns {Array} Array of {studentId, count} objects
   */
  getAllCounts: () => {
    const { sessionCounts } = get();
    return Array.from(sessionCounts.entries()).map(([studentId, count]) => ({
      studentId,
      count
    }));
  },

  /**
   * Get summary statistics
   * @returns {Object} Summary stats
   */
  getStats: () => {
    const { sessionCounts } = get();
    const counts = Array.from(sessionCounts.values());
    const totalStudents = counts.length;
    const completedStudents = counts.filter(count => count >= 7).length;
    const totalSessions = counts.reduce((sum, count) => sum + count, 0);
    
    return {
      totalStudents,
      completedStudents,
      totalSessions,
      averageSessionsPerStudent: totalStudents > 0 ? (totalSessions / totalStudents).toFixed(1) : 0
    };
  }
}));

export default useSessionCountStore;