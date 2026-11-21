import React, { useState, useEffect } from 'react';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import './blog.css'

const url_blog = "/api/v1/blogs";
const url_imagen =  "http://localhost:8084/uploads/blogs/";

export default function Blog() {
  const location = useLocation();
  const esAdmin = location.pathname.includes('/admin');

  const [blogs, setBlogs] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [modo, setModo] = useState('lista');
  const [blogEditable, setBlogEditable] = useState(null);

  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [imagen, setImagen] = useState(null);

  const [tituloEditado, setTituloEditado] = useState('');
  const [contenidoEditado, setContenidoEditado] = useState('');

  //estado del modal de mensajes
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: '',
    message: '',
    isSuccess: false,
  });
  const [blogAEliminar, setBlogAEliminar] = useState(null);

  const mostrarModal = (title, message, isSuccess) => {
    setModalContent({ title, message, isSuccess });
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
  };

  const limpiarFormulario = () => {
    setBlogEditable(null);
    setTitulo('');
    setContenido('');
    setImagen(null);
    setModo('lista');
  }
  
  /*------------BUSCAR BLOGS------------*/
  useEffect(() => {
    const cargarBlogs = async () => {
      try {
        const res = await fetch(url_blog);
        if (res.ok) {
          setBlogs(await res.json());
        }
      } catch (e) {
        console.error('Error al conectar con el servidor:', e);
      } finally {
        setCargando(false);
      }
    };
    cargarBlogs();
  }, []);

  /*------------CREAR BLOGS------------*/
  const controlCrear = async (e) => {
    e.preventDefault();
    if (!imagen){
      mostrarModal('Imagen requerida', 'Por favor, selecciona una imagen.', false);
      return; 
    }

    try {
      const formData = new FormData();
      formData.append('titulo', titulo);
      formData.append('contenido', contenido);
      formData.append('imagen', imagen);

      const res = await fetch(`${url_blog}/guardar`, {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const creado = await res.json();
        setBlogs([...blogs, creado]);
        limpiarFormulario();
        mostrarModal('Blog creado', '¡Blog creado con éxito!', true);
      } else {
        mostrarModal('Error', 'No se pudo crear el blog', false);
      }

    } catch (err) {
      console.error('Error al crear el blog', err);
      mostrarModal('Error de Conexion', 'No se pudo conectar con el servidor', false);
    }
  };

  /*------------ACTUALIZAR BLOGS------------*/
  const activarEdicion = (blog) => {
    setBlogEditable(blog);
    setTituloEditado(blog.titulo);
    setContenidoEditado(blog.contenido);
    setImagen(null);
    setModo('editar');
  };

  const guardarCambios = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('titulo', tituloEditado);
      formData.append('contenido', contenidoEditado);
      if(imagen){
        formData.append('imagen', imagen);
      }

      const res = await fetch(`${url_blog}/actualizar/${blogEditable.codigo}`, {
        method: 'PUT',
        body: formData,
      });

      if(res.ok){
        const actualizado = await res.json();
        setBlogs(blogs.map((b) => (b.codigo === actualizado.codigo ? actualizado : b)));
        limpiarFormulario();
        mostrarModal('Blog actualizado', 'Blog actualizado con éxito', true);
      }else{
        mostrarModal('Error', 'No se pudo actualizar el blog', false);
      }
    } catch (error) {
      console.log('Ha ocurrido un error actualizando el blog', error);
      mostrarModal('Error de Conexion', 'No se pudo conectar con el servidor', false);
    }
  };

  /*------------ELIMINAR BLOGS------------*/
  //abre el modal de confirmacion
  const controlELiminar = (blog) => {
    setBlogAEliminar(blog);
  };

  const cancelarEliminar = () => {
    setBlogAEliminar(null);
  };

  const confirmarEliminar = async () =>{
    const codigo = blogAEliminar.codigo;
    setBlogAEliminar(null);

    try{
      const res = await fetch(`${url_blog}/eliminar/${codigo}`, {
        method: 'DELETE',
      });

      if(res.ok){
        setBlogs(blogs.filter((b) => b.codigo !== codigo));
        mostrarModal('Blog eliminado', 'El blog ha sido eliminado', true);
      }else{
        const data = await res.json().catch(() => ({}));
        mostrarModal('Error', data.error || 'No se pudo eliminar el blog', false);
      }
    }catch(error){
      console.log("Error al eliminar el blog", error)
      mostrarModal('Error de Conexion', 'No se pudo conectar con el servidor', false);
    }
  }

  const modales = (
    <>
      {/*modal de confirmacion para eliminar */}
      <Modal show={blogAEliminar !== null} onHide={cancelarEliminar} centered>
        <Modal.Header closeButton>
          <Modal.Title>Eliminar Blog</Modal.Title>
        </Modal.Header>

        <Modal.Body className="text-start">
          <p>¿Estás seguro que quieres eliminar el blog "{blogAEliminar?.titulo}"?</p>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={cancelarEliminar}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={confirmarEliminar}>
            Eliminar
          </Button>
        </Modal.Footer>
      </Modal>

      {/*modal para mensajes de exito y error */}
      <Modal show={showModal} onHide={cerrarModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>{modalContent.title}</Modal.Title>
        </Modal.Header>

        <Modal.Body className="text-start">
          <p>{modalContent.message}</p>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="primary" onClick={cerrarModal}>
            Aceptar
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );

  if (cargando) {
    return <div style={{ padding: '20px' }}>Cargando blogs...</div>;
  }

  if ((modo === 'crear' || modo === 'editar') && esAdmin) {
    return (
      <>
        <div className="creacion-blog">
          <h3>{modo === 'crear' ? 'Creación de blog' : `Editando: ${blogEditable?.codigo}`}</h3>

          <form onSubmit={modo === 'crear' ? controlCrear : guardarCambios}>
            <div style={{ marginBottom: '15px' }}>
              <label>Título:</label>
              <input type="text" value={modo === 'crear' ? titulo : tituloEditado} onChange={e => modo === 'crear' ? setTitulo(e.target.value) : setTituloEditado(e.target.value)} style={{ width: '100%', padding: '8px', color: '#000' }} required />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label>Contenido:</label>
              <textarea 
                value={modo === 'crear' ? contenido : contenidoEditado} 
                onChange={e => modo === 'crear' ? setContenido(e.target.value) : setContenidoEditado(e.target.value)} 
                rows="5" 
                style={{ width: '100%', padding: '8px', color: '#000' }}
                required 
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label>Imagen:</label>
              <input type="file" accept="image/*" onChange={(e) => setImagen(e.target.files[0])} 
                style={{ width: '100%' }} required={modo === 'crear'} />
            </div>

            <Button type="submit" variant={modo === 'crear' ? 'primary' : 'success'} style={{ marginRight: '10px' }}>
              {modo === 'crear' ? 'Publicar' : 'Guardar Cambios'}
            </Button>

            <Button type="button" variant="secondary" onClick={() => {
              setBlogEditable(null);
              setModo('lista');
              setTitulo('');
              setContenido('');
              setImagen(null);
            }}>
              Cancelar
            </Button>

          </form>
        </div>
        {modales}
      </>
    );
  }

  return (
    <div>
      <div className="button-crear-blog">
        <h2 className="titulo-pagina">Blogs</h2>
        {esAdmin &&(
          <Button variant="primary" onClick={() => setModo('crear')}>
            Crear Blog
          </Button>
        )}
      </div>

      {blogs.length === 0 ? (
        <div>No hay blogs, ¡Escribe uno!</div>
      ) : (
        <div>
          {blogs.map((blog) => (
            <div key={blog.codigo}>
              <Link to={`/blogs/${blog.codigo}`}>
              <Card className="estructura-blogs-inicio" >
                <Card.Img src={`${url_imagen}${blog.imagen}`} className="tamano-imagen-blog"/>
                <div>
                  <Card.Title className="titulo-blog">{blog.titulo}</Card.Title>
                </div>
              </Card>
              </Link>

              {esAdmin &&(
                    <div className="separacion-botones-admin">
                      <Button variant="warning" onClick={() => activarEdicion(blog)}>
                        Editar
                      </Button>
                    
                      <Button variant="danger" onClick={() => controlELiminar(blog)}>
                        Eliminar
                      </Button>
                    </div>
                  )} 
            </div>
          ))}
        </div>
      )}
      {modales}
    </div> 
  );
} 