import { useEffect, useRef, useState } from 'react';
import { Form } from 'react-bootstrap';
import Input from '../atoms/Input';
import Button from '../atoms/Button';
import Image from '../atoms/Image';
import Text from '../atoms/Text';

function ProductForm({ form, onChange, onSubmit }) {
  const fileInput = useRef(null);
  const [preview, setPreview] = useState(null);

  // Vista previa de la imagen elegida (se actualiza cuando el lector termina)
  useEffect(() => {
    if (!form.imageFile) return;
    const reader = new FileReader();
    reader.onload = () => setPreview({ file: form.imageFile, src: reader.result });
    reader.readAsDataURL(form.imageFile);
    return () => {
      reader.onload = null;
    };
  }, [form.imageFile]);

  return (
    <Form onSubmit={onSubmit} style={{ maxWidth: '28rem' }}>
      <Input className="mb-3" name="name" placeholder="Nombre del producto" value={form.name} onChange={onChange} required />
      <Input className="mb-3" type="number" min="0" name="price" placeholder="Precio" value={form.price} onChange={onChange} required />
      <Input className="mb-3" type="number" min="0" name="stock" placeholder="Stock" value={form.stock} onChange={onChange} required />
      <Input className="mb-3" name="description" placeholder="Descripción" value={form.description} onChange={onChange} />
      <Form.Group className="mb-3">
        {/* Selector de archivo oculto: lo abre el botón */}
        <Form.Control
          ref={fileInput}
          type="file"
          name="imageFile"
          accept="image/png,image/jpeg,image/webp"
          aria-label="Imagen del producto"
          onChange={onChange}
          hidden
        />
        <Button type="button" variant="primary" onClick={() => fileInput.current.click()}>
          Subir imagen del producto
        </Button>

        <Text variant="small" className="d-block text-white text-break mt-2">
          {form.imageFile ? form.imageFile.name : 'Ninguna imagen seleccionada (JPG, PNG o WEBP, máx. 2 MB)'}
        </Text>
        {preview?.file === form.imageFile && <Image src={preview.src} alt="Vista previa del producto" className="neon-preview mt-2" />}
      </Form.Group>

      <Button type="submit" variant="primary">Agregar producto</Button>
    </Form>
  );
}

export default ProductForm;