import { Form } from 'react-bootstrap';
import Input from '../atoms/Input';
import Button from '../atoms/Button';

function ProductForm({ form, onChange, onSubmit }) {
  return (
    <Form onSubmit={onSubmit} style={{ maxWidth: '28rem' }}>
      <Input className="mb-3" name="name" placeholder="Nombre del producto" value={form.name} onChange={onChange} required />
      <Form.Group className="mb-3">
        <Form.Label htmlFor="imageFile" className="text-white">Imagen del producto</Form.Label>
        <Form.Control id="imageFile" type="file" name="imageFile" accept="image/*" onChange={onChange} />
        <Form.Text className="text-white-50">Máximo 2 MB. Se sube automáticamente a ImgBB.</Form.Text>
      </Form.Group>
      <Input className="mb-3" type="number" min="0" name="price" placeholder="Precio" value={form.price} onChange={onChange} required />
      <Input className="mb-3" type="number" min="0" name="stock" placeholder="Stock" value={form.stock} onChange={onChange} required />
      <Input className="mb-3" name="description" placeholder="Descripción" value={form.description} onChange={onChange} />
      <Button type="submit" variant="primary">Agregar producto</Button>
    </Form>
  );
}

export default ProductForm;