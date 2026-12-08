import { useState } from 'react';
import { Container, Tabs, Tab, Alert } from 'react-bootstrap';
import { useProducts } from '../context/ProductsContext';
import Text from '../components/atoms/Text';
import StockTable from '../components/organisms/StockTable';
import ProductForm from '../components/organisms/ProductForm';
import UsersPanel from '../components/organisms/UsersPanel';

const EMPTY_FORM = { name: '', imageFile: null, price: '', stock: '', description: '' };
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']; // los que acepta el backend

function Admin() {
  const { products, addProduct, updateProduct, deleteProduct } = useProducts();
  const [form, setForm] = useState(EMPTY_FORM);
  const [formKey, setFormKey] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    // Los inputs de archivo entregan el File en `files`, no en `value`
    setForm({ ...form, [name]: files ? files[0] ?? null : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validaciones antes de enviar al backend
    if (form.name.trim().length < 2) {
      setError('El nombre del producto debe tener al menos 2 caracteres.');
      return;
    }
    if (!form.imageFile) {
      setError('Selecciona una imagen.');
      return;
    }
    if (!IMAGE_TYPES.includes(form.imageFile.type)) {
      setError('Formato no permitido. Usa JPG, PNG o WEBP.');
      return;
    }
    if (form.imageFile.size > MAX_IMAGE_BYTES) {
      setError('La imagen no puede superar 2 MB.');
      return;
    }
    if (Number(form.price) <= 0) {
      setError('El precio debe ser mayor a 0.');
      return;
    }
    if (Number(form.stock) < 0) {
      setError('El stock no puede ser negativo.');
      return;
    }
    setError('');

    try {
      await addProduct({
        ...form, // incluye imageFile
        name: form.name.trim(),
        description: form.description.trim(),
      });
      setForm(EMPTY_FORM);
      setFormKey((k) => k + 1); // vuelve a montar el formulario y limpia el archivo
      setMessage('Producto agregado');
    } catch (err) {
      setError(err.message); // por ejemplo: "Ya existe un producto con ese nombre"
    }
  };

  const handleSave = async (id, price, stock) => {
    try {
      await updateProduct(id, price, stock);
      setError('');
      setMessage('Producto actualizado');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este producto?')) return;
    try {
      await deleteProduct(id);
      setError('');
      setMessage('Producto eliminado');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Container className="my-5">
      <Text variant="h1" className="text-white">Panel de administración</Text>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {message && (
        <Alert variant="success" dismissible onClose={() => setMessage('')}>
          {message}
        </Alert>
      )}

      <Tabs defaultActiveKey="stock" className="mb-3">
        <Tab eventKey="stock" title="Stock">
          <StockTable products={products} onSave={handleSave} onDelete={handleDelete} />
        </Tab>

        <Tab eventKey="producto" title="Producto">
          <ProductForm key={formKey} form={form} onChange={handleChange} onSubmit={handleSubmit} />
        </Tab>

        <Tab eventKey="usuarios" title="Usuarios" mountOnEnter>
          <UsersPanel />
        </Tab>
      </Tabs>
    </Container>
  );
}

export default Admin;