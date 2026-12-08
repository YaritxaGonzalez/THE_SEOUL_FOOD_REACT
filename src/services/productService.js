import { api } from './api';

// Backend → frontend (los componentes siguen usando name, price, image...)
function toProduct(p) {
  return {
    id: String(p.id),
    name: p.nombre,
    description: p.descripcion ?? '',
    price: p.precio,
    stock: p.stock ?? 0,
    category: p.categoria,
    // Catálogo inicial: "/imagenes/..." (front). Subidas: URL completa de ImgBB.
    image: p.imagen,
  };
}

// Frontend → backend
function toPayload({ name, description, price, stock, category, image }) {
  return {
    nombre: name,
    descripcion: description,
    precio: Number(price),
    stock: Number(stock),
    categoria: category,
    imagen: image,
  };
}

export async function getProducts() {
  const list = await api.get('/productos', { auth: false });
  return list.map(toProduct);
}

export function uploadProductImage(id, file) {
  const body = new FormData();
  body.append('archivo', file); // mismo nombre que @RequestPart("archivo")
  return api.post(`/productos/${id}/imagen`, body);
}

export async function createProduct({ imageFile, ...data }) {
  const created = await api.post(
    '/productos',
    toPayload({ category: 'Ramyeon', ...data, image: undefined })
  );
  if (!imageFile) return toProduct(created);
  try {
    return toProduct(await uploadProductImage(created.id, imageFile));
  } catch (e) {
    // Sin imagen el producto quedaría roto en el catálogo: se deshace la creación
    await deleteProduct(created.id).catch(() => {});
    throw e;
  }
}

// El backend exige el producto completo; la imagen se omite para no pisar su URL
export async function updateProduct(product, { price, stock }) {
  const updated = await api.put(
    `/productos/${product.id}`,
    toPayload({ ...product, price, stock, image: undefined })
  );
  return toProduct(updated);
}

export function deleteProduct(id) {
  return api.delete(`/productos/${id}`);
}