import { useState, useEffect, useRef } from "react";
import { Navigate } from 'react-router-dom';
import Button from 'react-bootstrap/Button';
import Table from 'react-bootstrap/Table';
import Card from 'react-bootstrap/Card';
import { BsFileEarmarkPdf } from "react-icons/bs";
import html2pdf from 'html2pdf.js';
import { obtenerUsuario } from '../../roles';

//headers con el token de la sesion
const obtenerHeaders = () => {
  try {
    const token = JSON.parse(localStorage.getItem('usuario'))?.token;
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  } catch {
    return {};
  }
};

export default function ComprasCliente() {
    const usuario = obtenerUsuario();
    const [compras, setCompras] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [compraSeleccionada, setCompraSeleccionada] = useState(null);
    const boletaRef = useRef(null);

    useEffect(() => {
        if (usuario) cargarCompras();
    }, []);

    const cargarCompras = async () => {
        try {
            const res = await fetch(`/api/v1/compras/mis-compras`, {
            headers: obtenerHeaders()
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            setCompras(Array.isArray(data) ? data : (data.compras ?? []));
        } catch (error) {
            console.error("Error al cargar compras:", error);
        } finally {
            setCargando(false);
        }
    };

    const formatearFecha = (fecha) =>
        fecha ? new Date(fecha).toLocaleString('es-CL') : '';

    const descargarBoletaPDF = (compra) => {
        setCompraSeleccionada(compra);

        setTimeout(() => {
        const elemento = boletaRef.current;
        if (!elemento) return;
        const opciones = {
            margin: 10,
            filename: `boleta_${compra.id}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
        };
        html2pdf().set(opciones).from(elemento).save();
        }, 500);
    };

    if (!usuario) return <Navigate to="/login" replace />;

    return (
        <main className="container my-4">
            <div className="wireframe-box p-4 mb-5 tabla_historial rounded shadow-sm">
                <h2 className="titulo mb-4">Mis Compras</h2>

                <Card className="mb-4 tabla_historial">
                <Card.Header className="bg-dark text-white">
                    <strong>Historial de mis compras</strong>
                </Card.Header>
                <Card.Body>
                    <Table className="table-bordered tabla_historial" responsive>
                    <thead>
                        <tr>
                        <th>N° Orden</th>
                        <th>Fecha</th>
                        <th>Productos</th>
                        <th>Total</th>
                        <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cargando ? (
                        <tr>
                            <td colSpan="5" className="text-center titulo">Cargando...</td>
                        </tr>
                        ) : compras.length === 0 ? (
                        <tr>
                            <td colSpan="5" className="text-center titulo">Aún no has realizado compras.</td>
                        </tr>
                        ) : (
                        compras.map(compra => (
                            <tr key={compra.id}>
                            <td>#{compra.id}</td>
                            <td>{formatearFecha(compra.fecha)}</td>
                            <td>
                                {(compra.detalles ?? []).map((item, i) => (
                                <div key={i}>
                                    {item.cantidad} x {item.producto?.nombre}
                                </div>
                                ))}
                            </td>
                            <td>${Number(compra.total).toLocaleString('es-CL')}</td>
                            <td>
                                <Button
                                className="botonPDF"
                                size="sm"
                                onClick={() => descargarBoletaPDF(compra)}
                                >
                                <BsFileEarmarkPdf className="me-1" /> Descargar Boleta
                                </Button>
                            </td>
                            </tr>
                        ))
                        )}
                    </tbody>
                    </Table>
                </Card.Body>
                </Card>

                {/*contenedor que genera la boleta en PDF */}
                <div style={{ display: 'none' }}>
                {compraSeleccionada && (
                    <div ref={boletaRef} className="p-4 bg-white text-dark" style={{ width: '600px' }}>
                    <h3 className="text-success mb-3">Boleta Electrónica - Nro #{compraSeleccionada.id}</h3>
                    <p><strong>Fecha:</strong> {formatearFecha(compraSeleccionada.fecha)}</p>
                    <hr />
                    <h5>Datos del Cliente</h5>
                    <p><strong>Nombre:</strong> {compraSeleccionada.nombre} {compraSeleccionada.apellido}</p>
                    <p><strong>Correo:</strong> {compraSeleccionada.correo}</p>
                    <p><strong>Teléfono:</strong> {compraSeleccionada.telefono}</p>
                    <hr />
                    <h5>Dirección de Envío</h5>
                    <p><strong>Calle:</strong> {compraSeleccionada.calle} {compraSeleccionada.depo ? `, Dpto: ${compraSeleccionada.depo}` : ''}</p>
                    <p><strong>Comuna / Región:</strong> {compraSeleccionada.comuna}, {compraSeleccionada.region}</p>
                    {compraSeleccionada.indicacion && <p><strong>Indicaciones:</strong> {compraSeleccionada.indicacion}</p>}
                    <hr />

                    <h5>Detalle del Pedido</h5>
                    <table style={{ width: '100%', fontSize: '12px' }}>
                        <thead>
                        <tr>
                            <th style={{ textAlign: 'left' }}>Producto</th>
                            <th style={{ textAlign: 'right' }}>Precio</th>
                            <th style={{ textAlign: 'right' }}>Cant.</th>
                            <th style={{ textAlign: 'right' }}>Subtotal</th>
                        </tr>
                        </thead>
                        <tbody>
                        {(compraSeleccionada.detalles ?? []).map((item, i) => {
                            const precio = item.producto?.precio ?? 0;
                            return (
                            <tr key={i}>
                                <td>{item.producto?.nombre}</td>
                                <td style={{ textAlign: 'right' }}>${precio.toLocaleString('es-CL')}</td>
                                <td style={{ textAlign: 'right' }}>{item.cantidad}</td>
                                <td style={{ textAlign: 'right' }}>${(precio * item.cantidad).toLocaleString('es-CL')}</td>
                            </tr>
                            );
                        })}
                        </tbody>
                    </table>
                    <h4 className="text-end mt-4">Total Pagado: ${Number(compraSeleccionada.total).toLocaleString('es-CL')}</h4>
                    </div>
                )}
                </div>
            </div>
        </main>
    );
}