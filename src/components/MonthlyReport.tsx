import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { FileDown, Calendar } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ClassReport {
  id: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  tipo_clase: string;
  students: {
    nombre: string;
    apellido: string;
    precio: number;
  }[];
  total: number;
}

export function MonthlyReport() {
  const [classes, setClasses] = useState<ClassReport[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    setStartDate(firstDay.toISOString().split('T')[0]);
    setEndDate(lastDay.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      loadClasses();
    }
  }, [startDate, endDate]);

  const loadClasses = async () => {
    setLoading(true);
    try {
      const { data: classesData } = await supabase
        .from('classes')
        .select('*')
        .gte('fecha', startDate)
        .lte('fecha', endDate)
        .order('fecha', { ascending: true })
        .order('hora_inicio', { ascending: true });

      if (!classesData) {
        setClasses([]);
        return;
      }

      const classesWithStudents = await Promise.all(
        classesData.map(async (cls) => {
          const { data: studentsData } = await supabase
            .from('class_students')
            .select(`
              precio,
              students (
                nombre,
                apellido
              )
            `)
            .eq('class_id', cls.id);

          const students = studentsData?.map((s: any) => ({
            nombre: s.students.nombre,
            apellido: s.students.apellido,
            precio: parseFloat(s.precio),
          })) || [];

          const total = students.reduce((sum, s) => sum + s.precio, 0);

          return {
            id: cls.id,
            fecha: cls.fecha,
            hora_inicio: cls.hora_inicio,
            hora_fin: cls.hora_fin,
            tipo_clase: cls.tipo_clase,
            students,
            total,
          };
        })
      );

      setClasses(classesWithStudents);
    } catch (error) {
      console.error('Error loading classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTotalGeneral = () => {
    return classes.reduce((sum, cls) => sum + cls.total, 0);
  };

  const exportToExcel = () => {
    const data = classes.flatMap((cls) =>
      cls.students.map((student) => ({
        Fecha: new Date(cls.fecha).toLocaleDateString('es-AR'),
        'Hora Inicio': cls.hora_inicio,
        'Hora Fin': cls.hora_fin,
        'Tipo de Clase': cls.tipo_clase === 'escuelita' ? 'Escuelita' : `${cls.tipo_clase} persona(s)`,
        Alumno: `${student.apellido}, ${student.nombre}`,
        Precio: student.precio,
      }))
    );

    data.push({
      Fecha: '',
      'Hora Inicio': '',
      'Hora Fin': '',
      'Tipo de Clase': '',
      Alumno: 'TOTAL',
      Precio: getTotalGeneral(),
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reporte');

    const fileName = `reporte_clases_${startDate}_${endDate}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-purple-600" />
          <h2 className="text-xl font-bold text-gray-800">Reporte de Clases</h2>
        </div>
        <button
          onClick={exportToExcel}
          disabled={classes.length === 0}
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
        >
          <FileDown className="w-4 h-4" />
          Exportar Excel
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fecha Inicio
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fecha Fin
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-center text-gray-500 py-8">Cargando...</p>
      ) : classes.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No hay clases registradas en este período</p>
      ) : (
        <>
          <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
            {classes.map((cls) => (
              <div key={cls.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-gray-800">
                      {new Date(cls.fecha).toLocaleDateString('es-AR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                    <p className="text-sm text-gray-600">
                      {cls.hora_inicio} - {cls.hora_fin} | {' '}
                      {cls.tipo_clase === 'escuelita' ? 'Escuelita' : `${cls.tipo_clase} persona(s)`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-green-600">
                      ${cls.total.toFixed(2)}
                    </p>
                  </div>
                </div>
                <div className="mt-2 space-y-1">
                  {cls.students.map((student, idx) => (
                    <div key={idx} className="flex justify-between text-sm bg-gray-50 p-2 rounded">
                      <span className="text-gray-700">
                        {student.apellido}, {student.nombre}
                      </span>
                      <span className="font-medium text-gray-800">
                        ${student.precio.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t-2 border-gray-300 pt-4">
            <div className="flex justify-between items-center">
              <p className="text-xl font-bold text-gray-800">Total a Cobrar</p>
              <p className="text-2xl font-bold text-green-600">
                ${getTotalGeneral().toFixed(2)}
              </p>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {classes.length} clase(s) registrada(s)
            </p>
          </div>
        </>
      )}
    </div>
  );
}
