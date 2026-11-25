import {createContext, useState, useEffect } from "react";

export const CarritoContext = createContext();

export function carrito({children}){
    const[carrito, setCarrito] = useState(()=>{
        const guardado = localStorage.getItem('carrito');
        return guardado ? JSON.parse(guardado):[];
    });

    useEffect(()=>{
        localStorage.setItem('carrito', JSON.stringify(carrito));
    }, [carrito]);

    const agregarProducto = (producto) => {
        const stock = producto.stock ?? Infinity;

        setCarrito((prev) => {
            const existe = prev.find((item) => item.id === producto.id);

            if (existe) {
            if (existe.cantidad >= stock) return prev;
            return prev.map((item) =>
                item.id === producto.id
                ? { ...item, stock, cantidad: item.cantidad + 1 }
                : item
            );
            }

            if (stock < 1) return prev;
            return [...prev, { ...producto, cantidad: 1 }];
        });
    };

    const eliminarProducto = (id) =>{
        setCarrito((prev)=> prev.filter((item)=>item.id !== id));
    }

    const aumentarCantidad = (id) => {
        setCarrito((prev) =>
            prev.map((item) =>
            item.id === id && item.cantidad < (item.stock ?? Infinity)
                ? { ...item, cantidad: item.cantidad + 1 }
                : item
            )
        );
    };

    const disminuirCantidad = (id) => {
        setCarrito((prev) =>
            prev.map((item) =>
            item.id === id && item.cantidad > 1
                ? { ...item, cantidad: item.cantidad - 1 }
                : item
            )
        );
    };

    const totalProductos = carrito.reduce((acc, item)=> acc + item.cantidad, 0);

    const costoTotal = carrito.reduce((acc, item)=>acc+item.precio * item.cantidad, 0)

    const limpiarCarrito = () => setCarrito([]);

    return (
    <CarritoContext.Provider value={{
      carrito,
      agregarProducto,
      eliminarProducto,
      aumentarCantidad,
      disminuirCantidad,
      totalProductos,
      costoTotal,
      limpiarCarrito
    }}>
      {children}
    </CarritoContext.Provider>
    )
}