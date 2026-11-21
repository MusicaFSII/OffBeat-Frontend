import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

const formatoPrecio = (precio) =>
  Number(precio ?? 0).toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  });

export default function CategoriasTienda() {
  const { id } = useParams();
  const [productos, setProductos] = useState([]);
  const [nombreCategoria, setNombreCategoria] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelado = false;

    const cargar = async () => {
      setCargando(true);
      setError(null);

      try {
        const [resProductos, resCategorias] = await Promise.all([
          fetch('/api/v1/productos'),
          fetch('/api/v1/categorias')
        ]);

        if (!resProductos.ok) throw new Error('No se pudieron cargar los productos');

        const dataProductos = await resProductos.json();
        const dataCategorias = resCategorias.ok ? await resCategorias.json() : [];

        if (cancelado) return;

        const lista = Array.isArray(dataProductos) ? dataProductos : [];
        const categorias = Array.isArray(dataCategorias) ? dataCategorias : [];

        const filtrados = id
          ? lista.filter((p) => String(p.codigoCategoria) === String(id))
          : lista;

        const categoria = categorias.find((c) => String(c.codigo) === String(id));

        setProductos(filtrados);
        setNombreCategoria(categoria?.nombre || (id ? `${id}` : 'Todos los productos'));
      } catch (err) {
        if (!cancelado) setError(err.message || 'Error al conectar con el servidor');
      } finally {
        if (!cancelado) setCargando(false);
      }
    };

    cargar();
    return () => {
      cancelado = true;
    };
  }, [id]);

  if (cargando) {
    return <div className="text-center p-5">Cargando productos...</div>;
  }

  if (error) {
    return <div className="text-center p-5">{error}</div>;
  }

  if (productos.length === 0) {
    return (
      <div className="text-center p-5">
        <p>No hay productos disponibles en esta categoría.</p>
        <Link to="/home">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <main className="container my-5">
      <div className="d-flex align-items-center mb-4">
        <h1 className="h2 m-0">{nombreCategoria}</h1>
      </div>

      <div className="row g-4">
        {productos.map((prod) => (
          <div className="col-12 col-md-4" key={prod.codigo}>
            <article className="card h-100 border-0 shadow-sm p-3">
              <div className="card-body p-0">
                <Link to={`/producto/${prod.codigo}`} className="card-link text-decoration-none">
                  <div
                    className="position-relative overflow-hidden mb-3"
                    style={{ background: '#f5f5f5', borderRadius: '4px' }}
                  >
                    <img
                      src={prod.imagenUrl}
                      alt={`Portada de ${prod.nombre}`}
                      className="img-fluid w-100"
                      loading="lazy"
                    />
                  </div>
                  <h3 className="h5 card-title mb-1">{prod.nombre}</h3>
                  <p className="card-text text-bright small mb-2">{prod.descripcion}</p>
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    {prod.enOferta === true && prod.porcOferta > 0 ? (
                      <span>
                        <span className="text-decoration-line-through me-2">
                          {formatoPrecio(prod.precio)}
                        </span>
                        <strong className="text-bright">{formatoPrecio(prod.precioFinal)}</strong>
                      </span>
                    ) : (
                      <strong className="text-bright">{formatoPrecio(prod.precio)}</strong>
                    )}
                  </div>
                </Link>
              </div>
            </article>
          </div>
        ))}
      </div>
    </main>
  );
}