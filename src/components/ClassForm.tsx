import React, { useState, useEffect } from 'react';
import { supabase, Student } from '../lib/supabase';
import { Calendar, Clock, X } from 'lucide-react';

interface ClassFormProps {
  onClassAdded: () => void;
}

interface SelectedStudent {
  student: Student;
  precio: string;
}

export function ClassForm({ onClassAdded }: ClassFormProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [fecha, setFecha] = useState('');
  const [horaInicio, setHoraInicio] = useState('');
  const [horaFin, setHoraFin] = useState('');
  const [tipoClase, setTipoClase] = useState<'1' | '2' | '3' | '4' | 'escuelita'>('1');
  const [selectedStudents, setSelectedStudents] = useState<SelectedStudent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    const { data } = await supabase
      .from('students')
      .select('*')
      .order('apellido', { ascending: true });
    if (data) setStudents(data);
  };

  const getMaxStudents = () => {
    switch (tipoClase) {
      case '1': return 1;
      case '2': return 2;
      case '3': return 3;
      case '4': return 4;
      case 'escuelita': return 100;
      default: return 1;
    }
  };

  const addStudent = (studentId: string) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;

    if (selectedStudents.some((s) => s.student.id === studentId)) {
      setError('Este alumno ya está agregado a la clase');
      return;
    }

    if (selectedStudents.length >= getMaxStudents()) {
      setError(`Esta clase solo permite ${getMaxStudents()} alumno(s)`);
      return;
    }

    setSelectedStudents([...selectedStudents, { student, precio: '' }]);
    setError('');
  };

  const removeStudent = (studentId: string) => {
    setSelectedStudents(selectedStudents.filter((s) => s.student.id !== studentId));
  };

  const updatePrecio = (studentId: string, precio: string) => {
    setSelectedStudents(
      selectedStudents.map((s) =>
        s.student.id === studentId ? { ...s, precio } : s
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (selectedStudents.length === 0) {
      setError('Debes agregar al menos un alumno');
      setLoading(false);
      return;
    }

    if (selectedStudents.some((s) => !s.precio || parseFloat(s.precio) <= 0)) {
      setError('Todos los alumnos deben tener un precio válido');
      setLoading(false);
      return;
    }

    try {
      const { data: classData, error: classError } = await supabase
        .from('classes')
        .insert([
          {
            fecha,
            hora_inicio: horaInicio,
            hora_fin: horaFin,
            tipo_clase: tipoClase,
          },
        ])
        .select()
        .single();

      if (classError) throw classError;

      const classStudents = selectedStudents.map((s) => ({
        class_id: classData.id,
        student_id: s.student.id,
        precio: parseFloat(s.precio),
      }));

      const { error: studentsError } = await supabase
        .from('class_students')
        .insert(classStudents);

      if (studentsError) throw studentsError;

      setFecha('');
      setHoraInicio('');
      setHoraFin('');
      setTipoClase('1');
      setSelectedStudents([]);
      onClassAdded();
    } catch (err: any) {
      setError(err.message || 'Error al registrar clase');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-5 h-5 text-green-600" />
        <h2 className="text-xl font-bold text-gray-800">Registrar Clase</h2>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
          <input
            type="date"
            required
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Clock className="w-4 h-4 inline mr-1" />
            Hora Inicio
          </label>
          <input
            type="time"
            required
            value={horaInicio}
            onChange={(e) => setHoraInicio(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Clock className="w-4 h-4 inline mr-1" />
            Hora Fin
          </label>
          <input
            type="time"
            required
            value={horaFin}
            onChange={(e) => setHoraFin(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Clase</label>
        <select
          value={tipoClase}
          onChange={(e) => {
            setTipoClase(e.target.value as any);
            setSelectedStudents([]);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
        >
          <option value="1">1 Persona</option>
          <option value="2">2 Personas</option>
          <option value="3">3 Personas</option>
          <option value="4">4 Personas</option>
          <option value="escuelita">Escuelita para Niños</option>
        </select>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Agregar Alumno ({selectedStudents.length}/{getMaxStudents()})
        </label>
        <select
          onChange={(e) => {
            if (e.target.value) {
              addStudent(e.target.value);
              e.target.value = '';
            }
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
        >
          <option value="">Seleccionar alumno...</option>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.apellido}, {student.nombre} (DNI: {student.dni})
            </option>
          ))}
        </select>
      </div>

      {selectedStudents.length > 0 && (
        <div className="mb-4 space-y-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Alumnos en esta clase:
          </label>
          {selectedStudents.map((selected) => (
            <div key={selected.student.id} className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-gray-800">
                  {selected.student.nombre} {selected.student.apellido}
                </p>
              </div>
              <div className="w-32">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Precio"
                  value={selected.precio}
                  onChange={(e) => updatePrecio(selected.student.id, e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <button
                type="button"
                onClick={() => removeStudent(selected.student.id)}
                className="text-red-600 hover:text-red-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
      >
        {loading ? 'Registrando...' : 'Registrar Clase'}
      </button>
    </form>
  );
}
