import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, Navigate, useParams } from 'react-router-dom';
import { 
  Menu, X, LayoutDashboard, ChevronRight, Plus, 
  ArrowUpRight, Users, Package, MapPin, Sprout, Database, Activity
} from 'lucide-react';
import { SHEET_CONFIGS, INITIAL_DATA } from './constants';
import { AppState, SheetConfig, RowData, ViewMode } from './types';
import DataTable from './components/DataTable';
import DynamicForm from './components/DynamicForm';
import Assistant from './components/Assistant';

// Icon mapping helper
const getIcon = (iconName: string, size = 20) => {
  const icons: any = { Users, Package, MapPin, Sprout, Database, LayoutDashboard };
  const Icon = icons[iconName] || LayoutDashboard;
  return <Icon size={size} />;
};

// --- Module View Component (The Engine) ---
const ModuleView = ({ 
  config, 
  data, 
  onSave, 
  onDelete 
}: { 
  config: SheetConfig, 
  data: RowData[], 
  onSave: (d: RowData) => void, 
  onDelete: (id: string) => void 
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedRecord, setSelectedRecord] = useState<RowData | undefined>(undefined);

  // Stats calculation
  const totalCount = data.length;
  const recentUpdate = data.length > 0 
    ? new Date(Math.max(...data.map(d => new Date(d.updatedAt).getTime()))).toLocaleDateString()
    : 'N/A';
  
  // Find a categorical field to summarize (first 'select' type found)
  const catField = config.fields.find(f => f.type === 'select');
  const uniqueCategories = catField 
    ? new Set(data.map(d => d[catField.key])).size 
    : 0;

  const handleEdit = (record: RowData) => {
    setSelectedRecord(record);
    setViewMode('edit');
  };

  const handleCreate = () => {
    setSelectedRecord(undefined);
    setViewMode('create');
  };

  const handleFormSubmit = (formData: RowData) => {
    onSave(formData);
    setViewMode('list');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      onDelete(id);
    }
  };

  const handleView = (record: RowData) => {
    setSelectedRecord(record);
    setViewMode('detail');
  };

  // Build context for AI
  const aiContext = `
    Module: ${config.name}
    Description: ${config.description}
    Total Records: ${totalCount}
    Fields: ${config.fields.map(f => f.label).join(', ')}
    Recent Data Sample: ${JSON.stringify(data.slice(0, 3))}
  `;

  return (
    <div className="space-y-6 relative">
      <Assistant contextData={aiContext} />

      {/* Stats Cards */}
      {viewMode === 'list' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Records</p>
              <h3 className="text-2xl font-bold text-gray-800">{totalCount}</h3>
            </div>
            <div className="bg-green-100 p-3 rounded-full text-green-600">
              <Database size={24} />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Last Updated</p>
              <h3 className="text-2xl font-bold text-gray-800">{recentUpdate}</h3>
            </div>
             <div className="bg-blue-100 p-3 rounded-full text-blue-600">
              <Activity size={24} />
            </div>
          </div>
          {catField && (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Active Categories</p>
                <h3 className="text-2xl font-bold text-gray-800">{uniqueCategories}</h3>
                <p className="text-xs text-gray-400 mt-1">Based on {catField.label}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full text-purple-600">
                <ArrowUpRight size={24} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Content Area */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold text-gray-800">{config.name}</h2>
             <button
              onClick={handleCreate}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors shadow-sm"
            >
              <Plus size={18} className="mr-2" />
              Add New
            </button>
          </div>
          <DataTable 
            config={config} 
            data={data} 
            onEdit={handleEdit} 
            onDelete={handleDelete}
            onView={handleView}
          />
        </div>
      )}

      {(viewMode === 'create' || viewMode === 'edit') && (
        <DynamicForm
          config={config}
          initialData={selectedRecord}
          onSubmit={handleFormSubmit}
          onCancel={() => setViewMode('list')}
        />
      )}

      {viewMode === 'detail' && selectedRecord && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-6 border-b pb-4">
            <h3 className="text-xl font-bold text-gray-800">Record Details</h3>
            <button onClick={() => setViewMode('list')} className="text-gray-500 hover:text-gray-700">Close</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {config.fields.map(field => (
              <div key={field.key} className="border-b border-gray-100 pb-2">
                <span className="block text-xs font-semibold text-gray-500 uppercase">{field.label}</span>
                <span className="block text-lg text-gray-800 mt-1">
                  {selectedRecord[field.key]?.toString() || '-'}
                </span>
              </div>
            ))}
            <div className="border-b border-gray-100 pb-2">
              <span className="block text-xs font-semibold text-gray-500 uppercase">Last Updated</span>
              <span className="block text-lg text-gray-800 mt-1">
                 {new Date(selectedRecord.updatedAt).toLocaleString()}
              </span>
            </div>
          </div>
          <div className="mt-8 flex space-x-3">
             <button 
               onClick={() => setViewMode('edit')}
               className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
             >
               Edit Record
             </button>
             <button 
               onClick={() => setViewMode('list')}
               className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
             >
               Back to List
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

// --- App Layout & Logic ---
const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [appData, setAppData] = useState<AppState>(INITIAL_DATA);
  const { moduleId } = useParams();
  const location = useLocation();

  // Helper: Persist to Mock Backend (State)
  const saveData = (sheetId: string, record: RowData) => {
    setAppData(prev => {
      const sheetData = prev[sheetId] || [];
      const now = new Date().toISOString();
      let newData;

      if (record.id && sheetData.find(r => r.id === record.id)) {
        // Edit
        newData = sheetData.map(r => r.id === record.id ? { ...record, updatedAt: now } : r);
      } else {
        // Create
        newData = [...sheetData, { ...record, id: Math.random().toString(36).substr(2, 9), updatedAt: now }];
      }
      return { ...prev, [sheetId]: newData };
    });
  };

  const deleteData = (sheetId: string, id: string) => {
    setAppData(prev => ({
      ...prev,
      [sheetId]: prev[sheetId].filter(r => r.id !== id)
    }));
  };

  // Identify current module config
  const currentConfig = SHEET_CONFIGS.find(c => c.id === moduleId);

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-green-900 text-white transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 flex items-center justify-between">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Sprout className="text-green-300" />
            AgriTech OS
          </h1>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-green-300">
            <X size={24} />
          </button>
        </div>

        <nav className="mt-4 px-4 space-y-2">
          {SHEET_CONFIGS.map(config => (
            <Link
              key={config.id}
              to={`/module/${config.id}`}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center px-4 py-3 rounded-lg transition-colors group ${
                moduleId === config.id 
                  ? "bg-green-800 text-white shadow-md" 
                  : "text-green-100 hover:bg-green-800 hover:text-white"
              }`}
            >
              <div className={`${moduleId === config.id ? "text-green-300" : "text-green-400 group-hover:text-white"}`}>
                {getIcon(config.icon)}
              </div>
              <span className="ml-3 font-medium">{config.name}</span>
              {moduleId === config.id && <ChevronRight size={16} className="ml-auto opacity-50" />}
            </Link>
          ))}
        </nav>
        
        <div className="absolute bottom-0 w-full p-4 bg-green-950">
          <div className="flex items-center space-x-3">
             <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-xs font-bold">JD</div>
             <div className="text-sm">
                <p className="font-medium">John Doe</p>
                <p className="text-green-400 text-xs">Farm Admin</p>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full w-full overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm h-16 flex items-center px-6 justify-between">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="md:hidden text-gray-600 focus:outline-none"
          >
            <Menu size={24} />
          </button>
          <div className="text-sm text-gray-500 hidden sm:block">
            {currentConfig ? `Dashboard > ${currentConfig.name}` : 'Dashboard'}
          </div>
          <div className="flex items-center space-x-4">
             {/* Notification bells etc could go here */}
          </div>
        </header>

        {/* Scrollable Area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            {currentConfig ? (
              <ModuleView 
                config={currentConfig}
                data={appData[currentConfig.id] || []}
                onSave={(data) => saveData(currentConfig.id, data)}
                onDelete={(id) => deleteData(currentConfig.id, id)}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                <Sprout size={64} className="text-green-300 mb-4" />
                <h2 className="text-2xl font-bold text-gray-700">Welcome to AgriTech Digital Ecosystem</h2>
                <p className="text-gray-500 max-w-md mt-2">
                  Select a module from the sidebar to manage Farmers, Crops, Inventory, or Field Data.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<DashboardLayout />} />
        <Route path="/module/:moduleId" element={<DashboardLayout />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;