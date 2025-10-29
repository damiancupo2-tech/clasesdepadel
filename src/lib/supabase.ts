import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Student = {
  id: string;
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  edad: number;
  created_at: string;
};

export type Class = {
  id: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  tipo_clase: '1' | '2' | '3' | '4' | 'escuelita';
  created_at: string;
};

export type ClassStudent = {
  id: string;
  class_id: string;
  student_id: string;
  precio: number;
  created_at: string;
};

export type ClassWithStudents = Class & {
  students: (Student & { precio: number })[];
};
