import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import * as XLSX from 'xlsx';
import { supabase } from '../lib/supabase';

interface StudentImportProps {
  onImportComplete: () => void;
}

export function StudentImport({ onImportComplete }: StudentImportProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      const students = jsonData.map((row: any) => ({
        nombre: row.nombre || row.Nombre || '',
        apellido: row.apellido || row.Apellido || '',
        dni: String(row.dni || row.DNI || ''),
        telefono: String(row.telefono || row.Teléfono || row.Telefono || ''),
        edad: parseInt(row.edad || row.Edad || '0'),
      }));

      if (students.length === 0) {
        throw new Error('El archivo no contiene datos válidos');
      }

      const { error: insertError } = await supabase.from('students').insert(students);

      if (insertError) throw insertError;

      setSuccess(`${students.length} alumno(s) importado(s) exitosamente`);
      onImportComplete();

      if (e.target) e.target.value = '';
    } catch (err: any) {
      setError(err.message || 'Error al importar archivo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <Upload className="w-5 h-5 text-green-600" />
        <h2 className="text-xl font-bold text-gray-800">Importar desde Excel</h2>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        El archivo debe tener las columnas: nombre, apellido, dni, telefono, edad
      </p>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          {success}
        </div>
      )}

      <label className="block">
        <div className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 cursor-pointer transition-colors">
          <div className="text-center">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <span className="text-sm text-gray-600">
              {loading ? 'Importando...' : 'Seleccionar archivo Excel'}
            </span>
          </div>
        </div>
        <input
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileUpload}
          disabled={loading}
          className="hidden"
        />
      </label>
    </div>
  );
}
