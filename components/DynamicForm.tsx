import React, { useState, useEffect } from 'react';
import { SheetConfig, RowData } from '../types';
import { MapPin, Loader2 } from 'lucide-react';

interface DynamicFormProps {
  config: SheetConfig;
  initialData?: RowData;
  onSubmit: (data: RowData) => void;
  onCancel: () => void;
}

const DynamicForm: React.FC<DynamicFormProps> = ({ config, initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<RowData>(initialData || { id: '', updatedAt: '' });
  const [locating, setLocating] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
        // Initialize defaults
        const defaults: any = {};
        config.fields.forEach(f => {
            if(f.type === 'boolean') defaults[f.key] = false;
            else defaults[f.key] = '';
        });
        setFormData({ id: '', updatedAt: '', ...defaults });
    }
  }, [initialData, config]);

  const handleChange = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleGetLocation = (key: string) => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setLocating(key);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`;
        handleChange(key, coords);
        setLocating(null);
      },
      (error) => {
        console.error("Error getting location", error);
        alert("Unable to retrieve your location");
        setLocating(null);
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
      <h2 className="text-xl font-semibold text-gray-800 mb-6 border-b pb-2">
        {initialData ? 'Edit Record' : 'Add New Record'}
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {config.fields.map((field) => (
          <div key={field.key} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </label>
            
            {['text', 'number', 'email', 'tel'].includes(field.type) ? (
              <input
                type={field.type}
                required={field.required}
                min={field.validation?.min}
                max={field.validation?.max}
                value={formData[field.key] || ''}
                onChange={(e) => handleChange(field.key, field.type === 'number' ? parseFloat(e.target.value) : e.target.value)}
                placeholder={field.type === 'tel' ? 'e.g. +88017...' : ''}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors"
              />
            ) : field.type === 'select' ? (
              <select
                required={field.required}
                value={formData[field.key] || ''}
                onChange={(e) => handleChange(field.key, e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-white"
              >
                <option value="">Select {field.label}</option>
                {field.options?.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            ) : field.type === 'date' ? (
              <input
                type="date"
                required={field.required}
                value={formData[field.key] || ''}
                onChange={(e) => handleChange(field.key, e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              />
            ) : field.type === 'boolean' ? (
              <div className="flex items-center h-full pt-6">
                 <input
                  type="checkbox"
                  checked={!!formData[field.key]}
                  onChange={(e) => handleChange(field.key, e.target.checked)}
                  className="w-5 h-5 text-green-600 rounded focus:ring-green-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-600">{field.label}</span>
              </div>
            ) : field.type === 'textarea' ? (
              <textarea
                rows={3}
                required={field.required}
                value={formData[field.key] || ''}
                onChange={(e) => handleChange(field.key, e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              />
            ) : field.type === 'location' ? (
              <div className="relative">
                <input
                  type="text"
                  readOnly={false}
                  placeholder="Latitude, Longitude"
                  value={formData[field.key] || ''}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => handleGetLocation(field.key)}
                  disabled={locating === field.key}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-green-600 p-1"
                  title="Use my current location"
                >
                  {locating === field.key ? <Loader2 size={18} className="animate-spin" /> : <MapPin size={18} />}
                </button>
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2 rounded-md bg-green-600 text-white hover:bg-green-700 font-medium shadow-sm transition-colors"
        >
          Save Record
        </button>
      </div>
    </form>
  );
};

export default DynamicForm;