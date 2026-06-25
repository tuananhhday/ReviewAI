import { fetchBackend, getBackendHotelId, isBackendConfigured } from '@/lib/backend-api';
import { backendResult, mockResult, type ServiceResult } from './data-source';

export interface WorkspaceSettings {
  hotelName: string;
  hotelAddress: string;
  organizationName: string;
  plan: string;
  timezone: string;
  currency: string;
  language: string;
}

export async function getWorkspaceSettings(): Promise<ServiceResult<WorkspaceSettings>> {
  const hotelId = getBackendHotelId();

  if (isBackendConfigured() && hotelId) {
    try {
      // 1. Fetch hotel details
      const hotel = await fetchBackend<any>(`/api/hotels/${hotelId}`, {
        auth: true,
      });

      // 2. Fetch organization details
      let organizationName = 'ReviewAI Group';
      let plan = 'Pro';
      if (hotel && hotel.organizationId) {
        try {
          const org = await fetchBackend<any>(`/api/organizations/${hotel.organizationId}`, {
            auth: true,
          });
          if (org) {
            organizationName = org.name || organizationName;
            plan = org.plan ? String(org.plan).toUpperCase() : plan;
          }
        } catch (e) {
          console.warn('Failed to fetch organization details:', e);
        }
      }

      return backendResult({
        hotelName: hotel?.name || 'ReviewAI Resort',
        hotelAddress: hotel?.address || '',
        organizationName,
        plan,
        timezone: 'Asia/Bangkok', // Fallback defaults as they are not columns in hotels entity
        currency: 'VND',
        language: 'vi',
      });
    } catch (error) {
      console.error('Failed to fetch workspace settings from backend:', error);
    }
  }

  // Fallback mock settings matching default Dalat Palace demo
  return mockResult({
    hotelName: 'Dalat Palace Heritage Hotel',
    hotelAddress: '2 Tran Phu, Dalat',
    organizationName: 'Dalat Palace',
    plan: 'Pro',
    timezone: 'Asia/Bangkok',
    currency: 'VND',
    language: 'vi',
  });
}
