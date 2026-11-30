import Button from 'react-bootstrap/Button';
import { BsFileEarmarkExcel } from "react-icons/bs";
import * as XLSX from 'xlsx';
import './BotonExcel.css';

const calcularAnchos = (tabla) =>
  tabla[0].map((_, col) => {
    const largo = tabla.reduce((max, fila) => {
      const valor = fila[col];
      const texto = valor instanceof Date ? 'dd-mm-yyyy hh:mm' : String(valor ?? '');
      return Math.max(max, texto.length);
    }, 0);
    return { wch: Math.min(largo + 3, 50) };
  });

const crearHoja = ({ encabezados, filas, formatos = {}, filtro = true }) => {
  const tabla = [encabezados, ...filas];
  const hoja = XLSX.utils.aoa_to_sheet(tabla, { dateNF: 'dd-mm-yyyy hh:mm' });

  Object.entries(formatos).forEach(([col, formato]) => {
    for (let fila = 1; fila < tabla.length; fila++) {
      const celda = hoja[XLSX.utils.encode_cell({ r: fila, c: Number(col) })];
      if (celda && celda.t === 'n') celda.z = formato;
    }
  });

  hoja['!cols'] = calcularAnchos(tabla);
  if (filtro) hoja['!autofilter'] = { ref: hoja['!ref'] };
  return hoja;
};

export const FORMATO_PESOS = '"$"#,##0';

export default function BotonExcel({ nombreArchivo, obtenerHojas, disabled = false, className = '' }) {
  const descargar = () => {
    try {
      const libro = XLSX.utils.book_new();
      obtenerHojas().forEach(datos => {
        XLSX.utils.book_append_sheet(libro, crearHoja(datos), datos.nombre);
      });
      const hoy = new Date().toLocaleDateString('sv-SE');
      XLSX.writeFile(libro, `${nombreArchivo}_${hoy}.xlsx`);
    } catch (error) {
      console.error("Error al generar el Excel:", error);
      alert('No se pudo generar el archivo Excel');
    }
  };

  return (
    <Button
      type="button"
      className={`botonExcel text-nowrap ${className}`}
      onClick={descargar}
      disabled={disabled}
    >
      <BsFileEarmarkExcel className="me-1" /> Descargar Excel
    </Button>
  );
}