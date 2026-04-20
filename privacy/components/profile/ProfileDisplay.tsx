'use client';

import { useState } from 'react';
import type { ProfileData } from '@/lib/services/profile-completeness-service';

interface ProfileDisplayProps {
  data: ProfileData;
  completenessScore: number;
}

export function ProfileDisplay({ data, completenessScore }: ProfileDisplayProps) {
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const startEdit = (field: string, currentValue: string) => {
    setEditingField(field);
    setEditValue(currentValue);
  };

  const cancelEdit = () => {
    setEditingField(null);
    setEditValue('');
  };

  const saveEdit = async (field: string) => {
    setLoading(true);
    // TODO: Implement field update API
    setLoading(false);
    setEditingField(null);
  };

  const getCountryName = (code: string) => {
    const countries: Record<string, string> = {
      US: 'United States',
      GB: 'United Kingdom',
      CA: 'Canada',
      AU: 'Australia',
      DE: 'Germany',
      FR: 'France',
      ES: 'Spain',
      IT: 'Italy',
      NL: 'Netherlands',
      SE: 'Sweden',
      NO: 'Norway',
      DK: 'Denmark',
      FI: 'Finland',
      IE: 'Ireland',
      BE: 'Belgium',
      AT: 'Austria',
      CH: 'Switzerland',
      PL: 'Poland',
      PT: 'Portugal',
      GR: 'Greece',
    };
    return countries[code] || code;
  };

  const getFieldLabel = (country: string) => {
    if (country === 'GB') {
      return { state: 'County', zipCode: 'Postcode' };
    } else if (['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'SE', 'DK', 'FI', 'IE', 'PT', 'GR', 'PL'].includes(country)) {
      return { state: 'Region/Province', zipCode: 'Postal Code' };
    }
    return { state: 'State', zipCode: 'ZIP Code' };
  };

  const labels = getFieldLabel(data.currentAddress?.country || 'US');

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <div className="bg-zinc-800/20 rounded-lg p-6 border border-zinc-700/20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Personal Information</h2>
          <button className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
            Edit Profile
          </button>
        </div>
        
        <div className="space-y-4">
          <ProfileField
            label="Full Name"
            value={`${data.firstName || ''} ${data.middleName ? `${data.middleName} ` : ''}${data.lastName || ''}`.trim()}
            icon="👤"
          />
          
          <ProfileField
            label="Date of Birth"
            value={data.dateOfBirth || 'Not provided'}
            icon="📅"
          />
          
          <ProfileField
            label="Phone Number"
            value={data.phoneNumbers?.[0] || 'Not provided'}
            icon="📞"
          />
        </div>
      </div>

      {/* Current Address */}
      <div className="bg-zinc-800/20 rounded-lg p-6 border border-zinc-700/20">
        <h2 className="text-xl font-bold text-white mb-6">Current Address</h2>
        
        <div className="space-y-4">
          <ProfileField
            label="Country"
            value={getCountryName(data.currentAddress?.country || '')}
            icon="🌍"
          />
          
          <ProfileField
            label="Street Address"
            value={data.currentAddress?.street || 'Not provided'}
            icon="🏠"
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ProfileField
              label="City"
              value={data.currentAddress?.city || 'Not provided'}
              icon="🏙️"
            />
            
            <ProfileField
              label={labels.state}
              value={data.currentAddress?.state || 'Not provided'}
              icon="📍"
            />
          </div>
          
          <ProfileField
            label={labels.zipCode}
            value={data.currentAddress?.zipCode || 'Not provided'}
            icon="📮"
          />
        </div>
      </div>

      {/* Template Usage Info */}
      <div className="bg-zinc-800/20 rounded-lg p-6 border border-zinc-700/20">
        <h3 className="text-lg font-semibold text-white mb-4">📧 How This Information Is Used</h3>
        <div className="space-y-3 text-sm text-gray-300">
          <div className="flex items-start gap-3">
            <span className="text-blue-400 mt-1">•</span>
            <div>
              <span className="font-medium">Removal Templates:</span> Your name and address are automatically inserted into removal request emails sent to data brokers.
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-blue-400 mt-1">•</span>
            <div>
              <span className="font-medium">Identity Verification:</span> Some brokers require date of birth to verify your identity before processing removal requests.
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-blue-400 mt-1">•</span>
            <div>
              <span className="font-medium">Email Source:</span> Removal requests are sent from your connected email account, not from this profile.
            </div>
          </div>
        </div>
      </div>

      {/* Additional Information */}
      {(data.previousAddresses?.length || data.previousNames?.length || data.nationalIds?.length) ? (
        <div className="bg-zinc-800/20 rounded-lg p-6 border border-zinc-700/20">
          <h2 className="text-xl font-bold text-white mb-6">Additional Information</h2>
          
          {data.previousAddresses && data.previousAddresses.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-300 mb-2">Previous Addresses</h3>
              <div className="text-sm text-white">
                {data.previousAddresses.length} address(es) on file
              </div>
            </div>
          )}
          
          {data.previousNames && data.previousNames.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-300 mb-2">Previous Names</h3>
              <div className="text-sm text-white">
                {data.previousNames.length} name(s) on file
              </div>
            </div>
          )}
          
          {data.nationalIds && data.nationalIds.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-300 mb-2">National IDs</h3>
              <div className="text-sm text-white">
                {data.nationalIds.length} ID(s) on file
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

interface ProfileFieldProps {
  label: string;
  value: string;
  icon?: string;
}

function ProfileField({ label, value, icon }: ProfileFieldProps) {
  return (
    <div className="flex items-center gap-4 p-4 bg-zinc-700/30 rounded-lg border border-zinc-600/30">
      {icon && (
        <div className="text-2xl">{icon}</div>
      )}
      <div className="flex-1">
        <div className="text-sm font-medium text-gray-300 mb-1">{label}</div>
        <div className="text-white">{value}</div>
      </div>
    </div>
  );
}
