/*
  # Sistema de Gestión de Clases de Paddle

  1. Nuevas Tablas
    - `students` (alumnos)
      - `id` (uuid, primary key)
      - `nombre` (text) - Nombre del alumno
      - `apellido` (text) - Apellido del alumno
      - `dni` (text, unique) - Documento de identidad
      - `telefono` (text) - Número de teléfono
      - `edad` (integer) - Edad del alumno
      - `created_at` (timestamptz) - Fecha de creación
    
    - `classes` (clases registradas)
      - `id` (uuid, primary key)
      - `fecha` (date) - Fecha de la clase
      - `hora_inicio` (time) - Hora de inicio
      - `hora_fin` (time) - Hora de fin
      - `tipo_clase` (text) - Tipo: '1', '2', '3', '4', 'escuelita'
      - `created_at` (timestamptz) - Fecha de registro
    
    - `class_students` (relación clase-alumno con precio)
      - `id` (uuid, primary key)
      - `class_id` (uuid, foreign key) - Referencia a la clase
      - `student_id` (uuid, foreign key) - Referencia al alumno
      - `precio` (numeric) - Precio que debe pagar el alumno
      - `created_at` (timestamptz) - Fecha de registro

  2. Seguridad
    - Habilitar RLS en todas las tablas
    - Políticas para acceso público (sistema local sin autenticación)
*/

-- Tabla de estudiantes
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  apellido text NOT NULL,
  dni text UNIQUE NOT NULL,
  telefono text NOT NULL,
  edad integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Tabla de clases
CREATE TABLE IF NOT EXISTS classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha date NOT NULL,
  hora_inicio time NOT NULL,
  hora_fin time NOT NULL,
  tipo_clase text NOT NULL CHECK (tipo_clase IN ('1', '2', '3', '4', 'escuelita')),
  created_at timestamptz DEFAULT now()
);

-- Tabla de relación clase-estudiante con precio
CREATE TABLE IF NOT EXISTS class_students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  precio numeric(10, 2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(class_id, student_id)
);

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_classes_fecha ON classes(fecha);
CREATE INDEX IF NOT EXISTS idx_class_students_class_id ON class_students(class_id);
CREATE INDEX IF NOT EXISTS idx_class_students_student_id ON class_students(student_id);

-- Habilitar RLS
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_students ENABLE ROW LEVEL SECURITY;

-- Políticas para acceso público (sistema local)
CREATE POLICY "Public access to students"
  ON students FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public access to classes"
  ON classes FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public access to class_students"
  ON class_students FOR ALL
  USING (true)
  WITH CHECK (true);