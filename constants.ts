import { SheetConfig, AppState } from './types';

// This file simulates the result of parsing the "Multi-Sheet Spreadsheet".
// In a real backend scenario, this configuration would be generated from the file upload.

export const SHEET_CONFIGS: SheetConfig[] = [
  {
    id: 'farmers',
    name: 'Farmers Directory',
    icon: 'Users',
    description: 'Manage farmer profiles, contact details, and land holdings.',
    fields: [
      { key: 'fullName', label: 'Full Name', type: 'text', required: true },
      { key: 'phone', label: 'Phone Number', type: 'tel', required: true },
      { key: 'email', label: 'Email Address', type: 'email' },
      { key: 'village', label: 'Village/Location', type: 'text', required: true },
      { key: 'farmSize', label: 'Farm Size (Acres)', type: 'number', required: true, validation: { min: 0 } },
      { key: 'primaryCrop', label: 'Primary Crop', type: 'select', options: ['Rice', 'Wheat', 'Maize', 'Vegetables', 'Cotton'], required: true },
      { key: 'active', label: 'Active Status', type: 'boolean' },
    ]
  },
  {
    id: 'crops',
    name: 'Crop Data',
    icon: 'Sprout',
    description: 'Track planting seasons, expected yields, and crop varieties.',
    fields: [
      { key: 'cropName', label: 'Crop Name', type: 'text', required: true },
      { key: 'variety', label: 'Variety', type: 'text' },
      { key: 'plantingDate', label: 'Planting Date', type: 'date', required: true },
      { key: 'harvestDate', label: 'Est. Harvest Date', type: 'date' },
      { key: 'expectedYield', label: 'Exp. Yield (kg/acre)', type: 'number' },
      { key: 'notes', label: 'Growth Notes', type: 'textarea' },
    ]
  },
  {
    id: 'inventory',
    name: 'Inventory',
    icon: 'Package',
    description: 'Monitor stock levels of seeds, fertilizers, and tools.',
    fields: [
      { key: 'itemName', label: 'Item Name', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'select', options: ['Fertilizer', 'Seeds', 'Pesticide', 'Machinery'], required: true },
      { key: 'quantity', label: 'Quantity In Stock', type: 'number', required: true },
      { key: 'unit', label: 'Unit', type: 'select', options: ['kg', 'liters', 'bags', 'units'], required: true },
      { key: 'restockLevel', label: 'Min. Restock Level', type: 'number' },
    ]
  },
  {
    id: 'field_visits',
    name: 'Field Visits',
    icon: 'MapPin',
    description: 'Log scouting reports, pest incidents, and agronomy advice.',
    fields: [
      { key: 'farmerId', label: 'Farmer Name', type: 'text', required: true }, // Ideally this would be a lookup
      { key: 'visitDate', label: 'Visit Date', type: 'date', required: true },
      { key: 'location', label: 'GPS Coordinates', type: 'location' },
      { key: 'issueType', label: 'Observation Type', type: 'select', options: ['Routine Check', 'Pest Outbreak', 'Disease', 'Nutrient Deficiency', 'Group Meeting'] },
      { key: 'severity', label: 'Severity', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'] },
      { key: 'recommendation', label: 'Recommendation', type: 'textarea' },
    ]
  }
];

// Helper to create UUIDs in browser without external lib for simplicity in this prompt
const generateId = () => Math.random().toString(36).substr(2, 9);

// Mock Data to pre-populate the "Database"
export const INITIAL_DATA: AppState = {
  farmers: [
    { id: generateId(), fullName: 'Rahim Uddin', phone: '01711223344', email: 'rahim@example.com', village: 'Sonapur', farmSize: 2.5, primaryCrop: 'Rice', active: true, updatedAt: new Date().toISOString() },
    { id: generateId(), fullName: 'Karim Ahmed', phone: '01999887766', village: 'Durgapur', farmSize: 5.0, primaryCrop: 'Wheat', active: true, updatedAt: new Date().toISOString() },
    { id: generateId(), fullName: 'Fatima Begum', phone: '01555667788', village: 'Sonapur', farmSize: 1.2, primaryCrop: 'Vegetables', active: true, updatedAt: new Date().toISOString() },
  ],
  crops: [
    { id: generateId(), cropName: 'Rice', variety: 'BRRI-28', plantingDate: '2023-11-15', harvestDate: '2024-04-15', expectedYield: 2400, notes: 'Good weather conditions so far.', updatedAt: new Date().toISOString() },
  ],
  inventory: [
    { id: generateId(), itemName: 'Urea', category: 'Fertilizer', quantity: 50, unit: 'bags', restockLevel: 10, updatedAt: new Date().toISOString() },
    { id: generateId(), itemName: 'Roundup', category: 'Pesticide', quantity: 15, unit: 'liters', restockLevel: 5, updatedAt: new Date().toISOString() },
  ],
  field_visits: [
    { id: generateId(), farmerId: 'Rahim Uddin', visitDate: '2023-12-01', location: '23.8103, 90.4125', issueType: 'Pest Outbreak', severity: 'Medium', recommendation: 'Apply pesticide twice a week.', updatedAt: new Date().toISOString() }
  ]
};