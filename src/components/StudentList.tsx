import React from 'react';
import { Student } from '../lib/supabase';
import { Users, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface StudentListProps {
  students: Student[];
  onStudentDeleted: () => void;
}

export function StudentList({ students, onStudentDeleted }: StudentListProps) {
  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este alumno?')) return;

    try {
      const { error } = await supabase.from('students').delete().eq('id', id);
      if (error) throw error;
      onStudentDeleted();
    } catch (err) {
      console.error('Error al eliminar alumno:', err);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <Users className="w-5 h-5 text-blue-600" />
        <h2 className="text-xl font-bold text-gray-800">
          Alumnos ({students.length})
        </h2>
      </div>

      {students.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No hay alumnos registrados</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-2 font-semibold text-gray-700">Nombre</th>
                <th className="text-left py-3 px-2 font-semibold text-gray-700">DNI</th>
                <th className="text-left py-3 px-2 font-semibold text-gray-700">Teléfono</th>
                <th className="text-left py-3 px-2 font-semibold text-gray-700">Edad</th>
                <th className="text-center py-3 px-2 font-semibold text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-2">
                    {student.nombre} {student.apellido}
                  </td>
                  <td className="py-3 px-2">{student.dni}</td>
                  <td className="py-3 px-2">{student.telefono}</td>
                  <td className="py-3 px-2">{student.edad}</td>
                  <td className="py-3 px-2 text-center">
                    <button
                      onClick={() => handleDelete(student.id)}
                      className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
