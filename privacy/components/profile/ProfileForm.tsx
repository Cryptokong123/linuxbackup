'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ProfileData } from '@/lib/services/profile-completeness-service';

interface ProfileFormProps {
  initialData?: ProfileData;
  onSuccess?: () => void;
}

export function ProfileForm({ initialData, onSuccess }: ProfileFormProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<ProfileData>({
    firstName: initialData?.firstName || '',
    middleName: initialData?.middleName || '',
    lastName: initialData?.lastName || '',
    dateOfBirth: initialData?.dateOfBirth || '',
    email: '', // Email comes from connected email account
    phoneNumbers: initialData?.phoneNumbers || [],
    currentAddress: {
      street: initialData?.currentAddress?.street || '',
      city: initialData?.currentAddress?.city || '',
      state: initialData?.currentAddress?.state || '',
      zipCode: initialData?.currentAddress?.zipCode || '',
      country: initialData?.currentAddress?.country || 'US',
    },
    previousAddresses: initialData?.previousAddresses || [],
    previousNames: initialData?.previousNames || [],
    nationalIds: initialData?.nationalIds || [],
  });

  const updateField = (field: keyof ProfileData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateAddress = (field: keyof NonNullable<ProfileData['currentAddress']>, value: string) => {
    setFormData(prev => ({
      ...prev,
      currentAddress: {
        ...prev.currentAddress!,
        [field]: value,
      },
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          profile: formData,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save profile');
      }

      if (onSuccess) {
        onSuccess();
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    if (step === 1) {
      return formData.firstName && formData.lastName && formData.dateOfBirth;
    }
    if (step === 2) {
      return (
        formData.currentAddress?.street &&
        formData.currentAddress?.city &&
        formData.currentAddress?.state &&
        formData.currentAddress?.zipCode &&
        formData.currentAddress?.country
      );
    }
    return true;
  };

  return (
    <div className="bg-zinc-800/20 rounded-lg border border-zinc-700/20">
      {/* Progress Steps */}
      <div className="p-6 border-b border-zinc-700/20">
        <div className="flex items-center justify-between mb-4">
          <StepIndicator active={step >= 1} completed={step > 1}>1</StepIndicator>
          <div className="flex-1 h-1 bg-zinc-700 mx-2">
            <div className={`h-full bg-blue-600 transition-all ${step > 1 ? 'w-full' : 'w-0'}`} />
          </div>
          <StepIndicator active={step >= 2} completed={step > 2}>2</StepIndicator>
          <div className="flex-1 h-1 bg-zinc-700 mx-2">
            <div className={`h-full bg-blue-600 transition-all ${step > 2 ? 'w-full' : 'w-0'}`} />
          </div>
          <StepIndicator active={step >= 3} completed={step > 3}>3</StepIndicator>
        </div>
        <div className="flex justify-between text-sm text-gray-400">
          <span>Personal Info</span>
          <span>Address</span>
          <span>Review</span>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mx-6 mt-6 p-4 bg-red-600/20 border border-red-600/50 rounded-lg text-red-400">
          {error}
        </div>
      )}

      {/* Step Content */}
      <div className="p-6">
        {step === 1 && (
          <BasicInfoStep
            data={formData}
            onChange={updateField}
          />
        )}
        
        {step === 2 && (
          <AddressStep
            data={formData.currentAddress!}
            onChange={updateAddress}
          />
        )}
        
        {step === 3 && (
          <ReviewStep data={formData} />
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="px-6 py-2 bg-zinc-700 text-white rounded-lg hover:bg-zinc-600 transition-colors"
              disabled={loading}
            >
              Back
            </button>
          )}
          <button
            onClick={() => step < 3 ? setStep(step + 1) : handleSubmit()}
            disabled={!canProceed() || loading}
            className="ml-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : step < 3 ? 'Next' : 'Save Profile'}
          </button>
        </div>
      </div>
    </div>
  );
}

function StepIndicator({ active, completed, children }: { active: boolean; completed: boolean; children: React.ReactNode }) {
  return (
    <div
      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors ${
        completed
          ? 'bg-blue-600 text-white'
          : active
          ? 'bg-blue-600/20 text-blue-400 border-2 border-blue-600'
          : 'bg-zinc-700 text-gray-400'
      }`}
    >
      {completed ? '✓' : children}
    </div>
  );
}

function BasicInfoStep({ data, onChange }: { data: ProfileData; onChange: (field: keyof ProfileData, value: any) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Personal Information</h2>
        <p className="text-gray-300 mb-6">
          This information will be used in removal request templates sent to data brokers.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            First Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={data.firstName || ''}
            onChange={(e) => onChange('firstName', e.target.value)}
            className="w-full px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            placeholder="John"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Middle Name
          </label>
          <input
            type="text"
            value={data.middleName || ''}
            onChange={(e) => onChange('middleName', e.target.value)}
            className="w-full px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            placeholder="Michael"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Last Name <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={data.lastName || ''}
          onChange={(e) => onChange('lastName', e.target.value)}
          className="w-full px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          placeholder="Doe"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Date of Birth <span className="text-red-400">*</span>
        </label>
        <input
          type="date"
          value={data.dateOfBirth || ''}
          onChange={(e) => onChange('dateOfBirth', e.target.value)}
          className="w-full px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <p className="text-xs text-gray-400 mt-1">
          Required by some brokers for identity verification
        </p>
      </div>

      <div className="bg-blue-600/20 border border-blue-600/50 rounded-lg p-4">
        <p className="text-sm text-blue-300">
          💡 <strong>Note:</strong> Your email address will be automatically used from your connected email account. 
          No need to enter it here.
        </p>
      </div>
    </div>
  );
}

function AddressStep({ data, onChange }: { data: NonNullable<ProfileData['currentAddress']>; onChange: (field: keyof NonNullable<ProfileData['currentAddress']>, value: string) => void }) {
  // Determine field labels based on country
  const getFieldLabels = () => {
    const country = data.country || 'US';
    
    if (country === 'GB') {
      return {
        state: 'County',
        zipCode: 'Postcode',
        statePlaceholder: 'e.g., Greater London',
        zipPlaceholder: 'e.g., SW1A 1AA',
      };
    } else if (['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'SE', 'DK', 'FI', 'IE', 'PT', 'GR', 'PL', 'CZ', 'HU', 'RO', 'BG'].includes(country)) {
      return {
        state: 'Region/Province',
        zipCode: 'Postal Code',
        statePlaceholder: 'e.g., Bavaria',
        zipPlaceholder: 'e.g., 10115',
      };
    } else {
      return {
        state: 'State',
        zipCode: 'ZIP Code',
        statePlaceholder: 'e.g., CA',
        zipPlaceholder: 'e.g., 90210',
      };
    }
  };

  const labels = getFieldLabels();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Current Address</h2>
        <p className="text-gray-300 mb-6">
          Your address helps data brokers accurately identify and remove your records.
        </p>
      </div>
      
      {/* Country FIRST */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Country <span className="text-red-400">*</span>
        </label>
        <select
          value={data.country}
          onChange={(e) => onChange('country', e.target.value)}
          className="w-full px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="US">United States</option>
          <option value="GB">United Kingdom</option>
          <option value="CA">Canada</option>
          <option value="AU">Australia</option>
          <option value="DE">Germany</option>
          <option value="FR">France</option>
          <option value="ES">Spain</option>
          <option value="IT">Italy</option>
          <option value="NL">Netherlands</option>
          <option value="SE">Sweden</option>
          <option value="NO">Norway</option>
          <option value="DK">Denmark</option>
          <option value="FI">Finland</option>
          <option value="IE">Ireland</option>
          <option value="BE">Belgium</option>
          <option value="AT">Austria</option>
          <option value="CH">Switzerland</option>
          <option value="PL">Poland</option>
          <option value="PT">Portugal</option>
          <option value="GR">Greece</option>
        </select>
        <p className="text-xs text-gray-400 mt-1">
          Select your country first - this will adapt the form fields below
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Street Address <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={data.street}
          onChange={(e) => onChange('street', e.target.value)}
          className="w-full px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          placeholder="123 Main Street"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            City <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={data.city}
            onChange={(e) => onChange('city', e.target.value)}
            className="w-full px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            placeholder="London"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            {labels.state} <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={data.state}
            onChange={(e) => onChange('state', e.target.value)}
            className="w-full px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            placeholder={labels.statePlaceholder}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {labels.zipCode} <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={data.zipCode}
          onChange={(e) => onChange('zipCode', e.target.value)}
          className="w-full px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          placeholder={labels.zipPlaceholder}
        />
      </div>
    </div>
  );
}

function ReviewStep({ data }: { data: ProfileData }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Review Your Information</h2>
        <p className="text-gray-300 mb-6">
          Please verify your information before saving. This will be used in removal request templates.
        </p>
      </div>
      
      <div className="space-y-4">
        <div className="border-b border-zinc-600 pb-4">
          <h3 className="text-lg font-semibold text-white mb-3">Personal Information</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-400">Name:</span>
              <span className="text-white ml-2">
                {data.firstName} {data.middleName && `${data.middleName} `}{data.lastName}
              </span>
            </div>
            <div>
              <span className="text-gray-400">Date of Birth:</span>
              <span className="text-white ml-2">{data.dateOfBirth}</span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-white mb-3">Current Address</h3>
          <div className="text-sm text-white">
            <p>{data.currentAddress?.street}</p>
            <p>
              {data.currentAddress?.city}, {data.currentAddress?.state} {data.currentAddress?.zipCode}
            </p>
            <p>{data.currentAddress?.country}</p>
          </div>
        </div>
      </div>

      <div className="bg-green-600/20 border border-green-600/50 rounded-lg p-4">
        <p className="text-sm text-green-300">
          ✓ Your profile is ready! This information will be securely encrypted and used in removal request templates.
        </p>
      </div>
    </div>
  );
}
