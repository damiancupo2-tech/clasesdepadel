import { useState, useEffect } from 'react';
import { StudentForm } from './components/StudentForm';
import { StudentList } from './components/StudentList';
import { StudentImport } from './components/StudentImport';
import { ClassForm } from './components/ClassForm';
import { MonthlyReport } from './components/MonthlyReport';
import { supabase, Student } from './lib/supabase';
import { Users, Calendar, FileText, Menu } from 'lucide-react';

type Tab = 'students' | 'classes' | 'reports';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('students');
  const [students, setStudents] = useState<Student[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadStudents = async () => {
    const { data } = await supabase
      .from('students')
      .select('*')
      .order('apellido', { ascending: true });
    if (data) setStudents(data);
  };

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
    loadStudents();
  };

  useEffect(() => {
    loadStudents();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <Menu className="w-8 h-8 text-orange-600" />
            <h1 className="text-2xl font-bold text-gray-900">
              Sistema de Gestión de Clases de Paddle
            </h1>
          </div>
        </div>
      </header>

      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('students')}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'students'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Users className="w-5 h-5" />
              Alumnos
            </button>
            <button
              onClick={() => setActiveTab('classes')}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'classes'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Calendar className="w-5 h-5" />
              Registrar Clases
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'reports'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText className="w-5 h-5" />
              Reportes
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'students' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StudentForm onStudentAdded={handleRefresh} />
              <StudentImport onImportComplete={handleRefresh} />
            </div>
            <StudentList students={students} onStudentDeleted={handleRefresh} />
          </div>
        )}

        {activeTab === 'classes' && (
          <div className="max-w-3xl mx-auto">
            <ClassForm onClassAdded={handleRefresh} />
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="max-w-4xl mx-auto">
            <MonthlyReport key={refreshKey} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
