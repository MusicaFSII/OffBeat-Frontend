import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import './productos.css';

const URL_PRODUCTOS = '/api/v1/productos';
const URL_CATEGORIAS = '/api/v1/categorias';

const formatoPrecio = (precio) => `$${Number(precio ?? 0).toLocaleString('es-CL')}`;

export default function CatalogoProductos() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaSel, setCategoriaSel] = useState(''); // '' = todas
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [resProd, resCat] = await Promise.all([
          fetch(URL_PRODUCTOS),
          fetch(URL_CATEGORIAS)
        ]);

        if (!resProd.ok) throw new Error(`Error ${resProd.status}`);

        const dataProd = await resProd.json();
        const dataCat = resCat.ok ? await resCat.json() : [];

        setProductos(Array.isArray(dataProd) ? dataProd : []);
        setCategorias(Array.isArray(dataCat) ? dataCat : []);
      } catch (error) {
        console.error('Error al conectar con el servidor:', error);
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, []);

  const productosFiltrados = useMemo(
    () =>
      categoriaSel
        ? productos.filter((p) => String(p.codigoCategoria) === String(categoriaSel))
        : productos,
    [productos, categoriaSel]
  );

  if (cargando) {
    return <div className="text-center p-5">Cargando catálogo...</div>;
  }

  return (
    <div className="container my-4">
      <div className="cartel mb-4 text-center">
        <h2>Catálogo de Productos</h2>
      </div>

      {/* Filtro por categoría (lista desplegable) */}
      <div className="d-flex align-items-center justify-content-end gap-2 mb-4">
        <label htmlFor="filtro-categoria" className="mb-0 fw-semibold">
          Categoría:
        </label>
        <select
          id="filtro-categoria"
          className="form-select w-auto"
          value={categoriaSel}
          onChange={(e) => setCategoriaSel(e.target.value)}
        >
          <option value="">Todas las categorías</option>
          {categorias.map((c) => (
            <option key={c.codigo} value={c.codigo}>
              {c.nombre}
            </option>
          ))}
        </select>
      </div>

      {productosFiltrados.length === 0 ? (
        <p className="text-center">No hay productos en esta categoría.</p>
      ) : (
        <div className="row">
          {productosFiltrados.map((prod) => (
            <div key={prod.codigo} className="col-12 col-sm-6 col-lg-3 mb-4">
              <Link to={`/producto/${prod.codigo}`} className="card-link text-decoration-none">
                <div className="card h-100 text-center p-3 shadow-sm">
                  <div
                    className="img-box mb-2 d-flex align-items-center justify-content-center"
                    style={{ height: '180px' }}
                  >
                    <img
                      src={prod.imagenUrl}
                      className="img-fluid"
                      alt={prod.nombre}
                      style={{ maxHeight: '100%', objectFit: 'contain' }}
                    />
                  </div>
                  <div className="justify-content-between">
                    <h6>{prod.nombre}</h6>
                    <div>
                      <span>Stock: {prod.stock}</span>

                      <div>
                        {prod.enOferta === true && prod.porcOferta > 0 ? (
                          <>
                            <span className="text-white text-decoration-line-through small d-block">
                              {formatoPrecio(prod.precio)}
                            </span>
                            <span className="fw-bold text-danger">
                              {formatoPrecio(prod.precioFinal)}
                            </span>
                          </>
                        ) : (
                          <span className="fw-bold text-primary">
                            {formatoPrecio(prod.precio)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}