import { screen, fireEvent } from '@testing-library/react';
import Admin from '../../pages/Admin';
import { renderApp, resetStorage } from '../test-utils';

function escribir(placeholder, valor) {
  fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value: valor } });
}

function elegirImagen(nombre = 'chips.webp') {
  const archivo = new File(['contenido'], nombre, { type: 'image/webp' });
  fireEvent.change(screen.getByLabelText('Imagen del producto'), {
    target: { files: [archivo] },
  });
}

// El formulario está en la pestaña "Producto"
function abrirFormulario() {
  fireEvent.click(screen.getByRole('tab', { name: 'Producto' }));
}

describe('Admin', () => {
  beforeEach(resetStorage);

  it('muestra el título y la tabla con todos los productos', () => {
    renderApp(<Admin />);
    expect(screen.getByText('Panel de administración')).toBeInTheDocument();
    expect(screen.getByText('Nongshim Chapagetti')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Guardar' }).length).toBe(16);
  });

  it('con datos válidos crea el producto, sube la imagen y muestra el mensaje', async () => {
    const respuesta = {
      id: 99, nombre: 'Kimchi Chips', descripcion: '', precio: 2500,
      stock: 5, categoria: 'Ramyeon', imagen: 'https://i.ibb.co/abc/chips.webp',
    };
    // 1ª llamada: crear producto; 2ª llamada: subir imagen
    spyOn(window, 'fetch').and.callFake(() =>
      Promise.resolve(new Response(JSON.stringify(respuesta), { status: 200 }))
    );
    renderApp(<Admin />);
    abrirFormulario();
    escribir('Nombre del producto', 'Kimchi Chips');
    elegirImagen();
    escribir('Precio', '2500');
    escribir('Stock', '5');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar producto' }));
    expect(await screen.findByText('Producto agregado')).toBeInTheDocument();
    expect(screen.getByText('Kimchi Chips')).toBeInTheDocument();
    expect(window.fetch).toHaveBeenCalledTimes(2);
  });

  it('si el backend rechaza el producto muestra su mensaje de error', async () => {
    spyOn(window, 'fetch').and.callFake(() =>
      Promise.resolve(
        new Response(JSON.stringify({ error: 'Ya existe un producto con ese nombre' }), { status: 409 })
      )
    );
    renderApp(<Admin />);
    abrirFormulario();
    escribir('Nombre del producto', 'Nongshim Chapagetti');
    elegirImagen('a.webp');
    escribir('Precio', '1000');
    escribir('Stock', '5');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar producto' }));
    expect(await screen.findByText('Ya existe un producto con ese nombre')).toBeInTheDocument();
  });

  it('con un nombre de 1 letra muestra error y no agrega el producto', () => {
    renderApp(<Admin />);
    abrirFormulario();
    escribir('Nombre del producto', 'A');
    elegirImagen('a.webp');
    escribir('Precio', '1000');
    escribir('Stock', '5');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar producto' }));
    expect(
      screen.getByText('El nombre del producto debe tener al menos 2 caracteres.')
    ).toBeInTheDocument();
    expect(screen.queryByText('Producto agregado')).not.toBeInTheDocument();
  });

  it('sin imagen seleccionada muestra error y no llama al backend', () => {
    spyOn(window, 'fetch');
    renderApp(<Admin />);
    abrirFormulario();
    escribir('Nombre del producto', 'Kimchi Chips');
    escribir('Precio', '1000');
    escribir('Stock', '5');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar producto' }));
    expect(screen.getByText('Selecciona una imagen.')).toBeInTheDocument();
    expect(window.fetch).not.toHaveBeenCalled();
  });

  it('si falla la subida de la imagen deshace la creación y muestra el error', async () => {
    const creado = { id: 99, nombre: 'Kimchi Chips', descripcion: '', precio: 2500, stock: 5, categoria: 'Ramyeon' };
    let llamada = 0;
    // 1ª: crear OK; 2ª: subida falla; 3ª: se elimina el producto creado
    spyOn(window, 'fetch').and.callFake(() => {
      llamada += 1;
      if (llamada === 1) return Promise.resolve(new Response(JSON.stringify(creado), { status: 200 }));
      if (llamada === 2) return Promise.resolve(new Response(JSON.stringify({ error: 'No se pudo subir la imagen' }), { status: 502 }));
      return Promise.resolve(new Response(null, { status: 204 }));
    });
    renderApp(<Admin />);
    abrirFormulario();
    escribir('Nombre del producto', 'Kimchi Chips');
    elegirImagen();
    escribir('Precio', '2500');
    escribir('Stock', '5');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar producto' }));
    expect(await screen.findByText('No se pudo subir la imagen')).toBeInTheDocument();
    expect(window.fetch).toHaveBeenCalledTimes(3);
    expect(window.fetch.calls.argsFor(2)[1].method).toBe('DELETE');
  });
});