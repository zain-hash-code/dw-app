/**
 * @fileoverview Dashboard Service for Instructor
 * 
 * This service handles dashboard data retrieval for instructors,
 * providing summary statistics, recent activities, and key metrics
 * for the instructor's dashboard view.
 * 
 * @module services/instructor/dashboardService
 */

import axios from "@/utils/axios";

/**
 * Fetch dashboard data for instructor
 * Retrieves summary statistics and metrics for the instructor dashboard
 * @param {string|null} [dateFilter=null] - Optional date filter ("week", "month", "year", or "all")
 * @returns {Promise<Object>} Promise resolving to dashboard data with statistics
 * @throws {Error} If the request fails
 */
export function fetchDashboardData(dateFilter = null) {
  const params = {};
  if (dateFilter && dateFilter !== "all") {
    params.date_filter = dateFilter; // "week", "month", "year"
  }
  
  return axios
    .get("/instructor/dashboard", { params })
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
}
